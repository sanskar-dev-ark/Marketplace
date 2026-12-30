#!/usr/bin/env python3
"""Turns the design's screens (*.dc.html) into Vue screens in src/screens.

    python3 tools/from-design.py <folder with the design's files> [Screen ...]

Only for bringing in a new or changed screen: it overwrites that screen, and any work done on it since.
"""
import hashlib, html, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source, only = sys.argv[1], sys.argv[2:]
routes = re.findall(r"path: '([^']+)', web: '(\w+)'(?:, phone: '(\w+)')?", open(f'{HERE}/src/routes.js').read())
ADDRESS, SCREENS = {}, []
for path, web, phone in routes:
    for name in filter(None, (web, phone)):
        ADDRESS.setdefault(name, path)
        if name not in SCREENS: SCREENS.append(name)
WITH_PHONE = {web for _, web, phone in routes if phone}
VOID = {'input', 'img', 'br', 'hr', 'meta', 'link', 'source', 'wbr', 'col'}
art_file = f'{HERE}/src/parts/art.json'
art = json.load(open(art_file)) if os.path.exists(art_file) else {}
common_css = None


def parse(text):
    """A tree of [tag, [(name, value)], children]; text is a plain string."""
    root = ['', [], []]
    stack = [root]
    for m in re.finditer(r'<!--.*?-->|</([\w-]+)\s*>|<([a-zA-Z][\w-]*)((?:\s+[\w:@.-]+(?:\s*=\s*"[^"]*")?)*)\s*(/?)>|[^<]+', text, re.S):
        token, end, tag, attrs, closed = m.group(0), m.group(1), m.group(2), m.group(3), m.group(4)
        if token.startswith('<!--'): continue
        if end:
            assert stack[-1][0] == end, (end, stack[-1][0], token)
            stack.pop()
        elif tag:
            pairs = re.findall(r'([\w:@.-]+)(?:\s*=\s*"([^"]*)")?', attrs)
            first = {k: v for k, v in reversed(pairs)}  # like a browser: of two with the same name, the first counts
            node = [tag, [(k, first.pop(k)) for k, _ in pairs if k in first], []]
            stack[-1][2].append(node)
            if not closed and tag not in VOID: stack.append(node)
        else: stack[-1][2].append(token)
    assert len(stack) == 1, [s[0] for s in stack]
    return root


def get(node, name): return next((v for k, v in node[1] if k == name), '')
def links(text): return re.sub(r'\b([PQS]\w+)\.dc\.html', lambda m: ADDRESS[m.group(1)], text)
def raw(node):
    if isinstance(node, str): return node
    attrs = ''.join(f' {k}="{v}"' for k, v in node[1])
    return f'<{node[0]}{attrs}>' + ''.join(map(raw, node[2])) + f'</{node[0]}>'


def tidy(node, screen):
    """Takes out what the app draws once for every screen, and the phone's own status bar."""
    kept = []
    for child in node[2]:
        if isinstance(child, str): kept.append(child); continue
        tag, style = child[0], get(child, 'style')
        if tag == 'div' and child[2] and isinstance(child[2][0], str) and child[2][0].startswith('9:41'): continue
        if get(child, 'class') == 'mob' and screen in WITH_PHONE: continue
        if tag == 'aside' and get(child, 'class') == 'side' and screen not in ('PSignUp', 'PMain'):
            kept.append(['SideNav', [], []]); continue
        if tag == 'nav' and 'repeat(5, 1fr)' in style and screen[0] == 'Q':
            kept.append(['TabBar', [], []]); continue
        if tag == 'svg':
            inner = ''.join(map(raw, child[2]))
            if len(inner) > 600 and '{{' not in inner:
                words = re.sub(r'[^a-z0-9]+', '-', html.unescape(' '.join(re.findall(r'<text[^>]*>([^<]+)', inner))).lower()).strip('-')[:28].strip('-')
                name = (words or 'art') + '-' + hashlib.sha1(inner.encode()).hexdigest()[:4]
                art[name] = inner
                kept.append([tag, child[1], [['Art', [('name', name)], []]]]); continue
        tidy(child, screen)
        kept.append(child)
    node[2] = kept


def value(expression, scope):
    expression = expression.strip()
    assert re.fullmatch(r'[\w.]+', expression), expression
    return expression if expression.split('.')[0] in scope else 'v.' + expression


def attribute(tag, name, text, scope):
    if name.startswith('hint-'): return None
    whole = re.fullmatch(r'\s*\{\{([^}]*)\}\}\s*', text)
    if name.startswith('on') and name[2:3].isupper():
        event = name[2:].lower()
        return f'@{event}="{value(whole.group(1), scope)}"'
    if whole: return f':{name}="{value(whole.group(1), scope)}"'
    if '{{' in text: return f':{name}="`' + re.sub(r'\{\{([^}]*)\}\}', lambda m: '${' + value(m.group(1), scope) + '}', text) + '`"'
    return f'{name}="{links(text)}"' if text else name


def write(node, scope, depth):
    if isinstance(node, str): return re.sub(r'\{\{([^}]*)\}\}', lambda m: '{{ ' + value(m.group(1), scope) + ' }}', re.sub(r'\s+', ' ', node))
    tag, attrs, children = node
    if tag == 'sc-if': open_tag, tag = f'<template v-if="{value(get(node, "value").strip("{} "), scope)}"', 'template'
    elif tag == 'sc-for':
        item = get(node, 'as')
        open_tag, tag = f'<template v-for="({item}, {item}_i) in {value(get(node, "list").strip("{} "), scope)}" :key="{item}_i"', 'template'
        scope = scope | {item}
    else: open_tag = ' '.join([f'<{tag}'] + [a for a in (attribute(tag, k, v, scope) for k, v in attrs) if a])
    if tag in VOID or not children: return open_tag + (' />' if tag in VOID or tag[0].isupper() or tag in ('path', 'rect', 'circle', 'ellipse', 'stop', 'image') else f'></{tag}>')
    # New lines only between two tags: next to text they would show as a space.
    pad = '\n' + '\t' * (depth + 1)
    out = open_tag + '>'
    for i, child in enumerate(children):
        if not isinstance(child, str) and (i == 0 or not isinstance(children[i - 1], str)) and node[0] not in ('text',): out += pad
        out += write(child, scope, depth + 1)
    if not isinstance(children[-1], str): out += '\n' + '\t' * depth
    return out + f'</{tag}>'


def styles(text): return re.search(r'<style>(.*?)</style>', text, re.S).group(1).strip().split('\n')


texts = {name: open(f'{source}/{name}.dc.html').read() for name in SCREENS}
common_css = [line for line in styles(texts['PHome']) if all(line in styles(t) for t in texts.values())]
for name in only or SCREENS:
    text = texts[name]
    body = text[text.index('</helmet>') + 9:text.index('</x-dc>')].strip()
    tree = parse(body)
    tidy(tree, name)
    roots = [c for c in tree[2] if not isinstance(c, str) or c.strip()]
    if name[0] == 'Q':  # the frame of the drawn phone becomes the real screen
        root = roots[0]
        root[1] = [(k, v.replace('width: 390px', 'width: 100%').replace('height: 844px', 'height: 100dvh') if k == 'style' else v) for k, v in root[1]]
    markup = '\n'.join('\t' + write(c, frozenset(), 1) for c in roots)
    if name[0] == 'Q': markup = re.sub(r'padding: (5\d)px ', lambda m: f'padding: calc(env(safe-area-inset-top) + {int(m.group(1)) - 44}px) ', markup)
    logic = re.search(r'class Component extends DCLogic \{\n(.*)\n\}\s*</script>', text, re.S)
    logic = logic.group(1) if logic else ''
    own = [line for line in styles(text) if line not in common_css]
    used = [p for p in ('SideNav', 'TabBar', 'Art') if f'<{p}' in markup]
    imports = ''.join(f"import {p} from '../parts/{p}.vue'\n" for p in used)
    code = "import { Logic, useLogic } from '../logic'\n" + imports + '\nclass Screen extends Logic {\n' + links(re.sub(r'^', '\t', logic, flags=re.M)) + '\n}\nconst v = useLogic(Screen)\n'
    if 'v.' not in re.sub(r'<style.*', '', markup): code = imports
    open(f'{HERE}/src/screens/{name}.vue', 'w').write(f'<template>\n{markup}\n</template>\n\n<script setup>\n{code}</script>\n' + (f'\n<style scoped>\n' + '\n'.join(own) + '\n</style>\n' if own else ''))
json.dump(art, open(art_file, 'w'), indent=0, sort_keys=True)
if not only: open(f'{HERE}/src/design.css', 'w').write('/* The rules every screen of the design shares. */\n' + '\n'.join(common_css) + '\n')
print(len(only or SCREENS), 'screens,', len(art), 'pictures')
