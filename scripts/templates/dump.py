"""JSON with two spaces of indent, where what fits on a line of 120 is written on one."""
import json


def dumps(v, indent=0, lead=0):
    one = json.dumps(v, ensure_ascii=False, separators=(", ", ": "))
    if len(one) + indent + lead <= 120 or not isinstance(v, (dict, list)) or not v:
        return one
    pad = " " * (indent + 2)
    if isinstance(v, dict):
        inner = []
        for k, x in v.items():
            key = json.dumps(k, ensure_ascii=False) + ": "
            inner.append(pad + key + dumps(x, indent + 2, len(key)))
        return "{\n" + ",\n".join(inner) + "\n" + " " * indent + "}"
    inner = [pad + dumps(x, indent + 2) for x in v]
    return "[\n" + ",\n".join(inner) + "\n" + " " * indent + "]"
