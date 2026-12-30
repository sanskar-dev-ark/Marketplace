namespace Marketplace.Api.Security;

/// <summary>Who this request (or background job) is for. Set once, after the token or key has been checked.</summary>
public sealed class Caller
{
    public int ClientId { get; private set; }
    public int UserId { get; private set; }
    public bool IsAdmin { get; private set; }
    public string Ip { get; set; } = "";

    public void Become(int clientId, int userId = default, bool isAdmin = false)
    {
        if (ClientId != 0 && ClientId != clientId) throw new InvalidOperationException("The caller cannot change client app.");
        (ClientId, UserId, IsAdmin) = (clientId, userId, isAdmin);
    }
}
