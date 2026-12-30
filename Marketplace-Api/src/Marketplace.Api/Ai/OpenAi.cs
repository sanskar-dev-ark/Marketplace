using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using Marketplace.Api.Data;
using Marketplace.Api.Security;

namespace Marketplace.Api.Ai;

/// <summary>The only class that talks to OpenAI. Its errors are safe to show.</summary>
public sealed class OpenAi(HttpClient http, Settings settings, Caller caller, ILogger<OpenAi> log)
{
    static ApiException Fail(string message, int status = 502) => new(status, "ai_failed", message);

    public void RequireSetUp() { if (settings.OpenAi.ApiKey == "") throw Fail("The AI is not set up on this server yet.", 503); }

    string textModel = settings.OpenAi.TextModel, imageModel = settings.OpenAi.ImageModel;

    /// <summary>Which models to use for this request. The OpenAI key is always ours.</summary>
    public void Use(ClientApp client, EndUser? person)
    {
        textModel = OpenAiSettings.Pick(settings.OpenAi.TextChoices, person?.TextModel ?? "", client.TextModel);
        imageModel = OpenAiSettings.Pick(settings.OpenAi.ImageChoices, person?.ImageModel ?? "", client.ImageModel);
    }

    // If one person misuses the AI, OpenAI can tell them apart from everyone else without learning who they are.
    string Person => Convert.ToHexStringLower(HMACSHA256.HashData(settings.SigningBytes, Encoding.UTF8.GetBytes($"ai-user|{caller.ClientId}|{caller.UserId}")));

    async Task<JsonNode> Call(string path, object body, int seconds, CancellationToken cancel)
    {
        RequireSetUp();
        using var request = new HttpRequestMessage(HttpMethod.Post, settings.OpenAi.BaseUrl.TrimEnd('/') + path) { Content = JsonContent.Create(body) };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", settings.OpenAi.ApiKey);
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(cancel);
        limit.CancelAfter(TimeSpan.FromSeconds(seconds));
        try
        {
            using var response = await http.SendAsync(request, limit.Token);
            var text = await response.Content.ReadAsStringAsync(limit.Token);
            JsonNode? json = null;
            try { json = JsonNode.Parse(text); } catch (JsonException) { }
            if (response.IsSuccessStatusCode && json is not null) return json;
            var code = json?["error"]?["code"]?.ToString() ?? "";
            log.LogWarning("OpenAI {Path} answered {Status} {Code}", path, (int)response.StatusCode, code);
            throw code is "moderation_blocked" or "content_policy_violation" ? Fail("The AI declined that picture. Describe it differently.", 422) : response.StatusCode switch
            {
                HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden or HttpStatusCode.NotFound => Fail("The AI is not set up correctly on this server.", 503),
                HttpStatusCode.TooManyRequests => Fail("The AI is busy. Try again in a minute.", 503),
                _ => Fail("The AI could not complete the request. Please try again.")
            };
        }
        catch (OperationCanceledException) when (!cancel.IsCancellationRequested) { throw Fail("The AI took too long. Please try again.", 504); }
        catch (HttpRequestException) { throw Fail("The AI could not be reached. Please try again."); }
    }

    /// <summary>One structured answer. `check` lists what is wrong with it; the model gets one chance to correct that.</summary>
    public async Task<T> Ask<T>(string name, string instructions, object context, JsonNode schema, Func<T, List<string>> check, string effort, Func<CancellationToken, Task<bool>> mayTryAgain, CancellationToken cancel)
    {
        var input = new List<object> { new { role = "user", content = JsonSerializer.Serialize(context, Designs.Design.Json) } };
        for (var attempt = 0; ; attempt++)
        {
            var json = await Call("/responses", new
            {
                model = textModel, instructions, input, reasoning = new { effort }, max_output_tokens = 32000, store = false, safety_identifier = Person,
                text = new { format = new { type = "json_schema", name, strict = true, schema } }
            }, 120, cancel);
            if (json["status"]?.ToString() == "incomplete") throw Fail("The AI ran out of room. Try a shorter description.");
            var parts = (json["output"]?.AsArray() ?? []).Where(o => o?["type"]?.ToString() == "message").SelectMany(o => o!["content"]?.AsArray() ?? []).ToList();
            if (parts.Any(p => p?["type"]?.ToString() == "refusal")) throw Fail("The AI declined this request. Describe it differently.", 422);
            var text = string.Concat(parts.Where(p => p?["type"]?.ToString() == "output_text").Select(p => p!["text"]!.ToString()));
            T? result;
            try { result = JsonSerializer.Deserialize<T>(text, Designs.Design.Json); } catch (JsonException) { result = default; }
            if (result is null) throw Fail("The AI sent an unreadable answer. Please try again.");
            var problems = check(result);
            if (problems.Count == 0 || attempt == 1 || !await mayTryAgain(cancel)) return result;
            input.Add(new { role = "assistant", content = text });
            input.Add(new { role = "user", content = "Correct these problems and return the full answer again:\n- " + string.Join("\n- ", problems) });
        }
    }

    public async Task<byte[]> Picture(string prompt, string size, CancellationToken cancel)
    {
        var json = await Call("/images/generations", new
        {
            model = imageModel, prompt, size, quality = settings.OpenAi.ImageQuality, n = 1, output_format = "jpeg", output_compression = 88, safety_identifier = Person
        }, 180, cancel);
        var data = json["data"]?.AsArray().FirstOrDefault()?["b64_json"]?.ToString();
        return string.IsNullOrEmpty(data) ? throw Fail("The AI did not return a picture. Please try again.") : Convert.FromBase64String(data);
    }
}
