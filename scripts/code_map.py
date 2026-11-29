#!/usr/bin/env python3
"""Print where the code for each feature is, so it can be found without reading every file.

scripts/code_map.py           every feature, page and shared component
scripts/code_map.py items     one feature, both sides
scripts/code_map.py components  each shared component's CSS classes and who uses it
"""

import ast
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND_FEATURES = ROOT / "backend/app/features"
FRONTEND = ROOT / "frontend/src"
TS_EXPORT = re.compile(
    r"^export (?:default )?(?:async )?(?:function|const|interface|type|class) (\w+)", re.M
)
NAME = re.compile(r"\w+")
ROUTE_METHODS = {"get", "post", "patch", "put", "delete"}
FEATURE_IMPORT = re.compile(r"import \{([^}]+)\} from \"@/(features/[\w-]+|components/\w+)\"")
COMPONENT_IMPORT = re.compile(r"from \"@/components/(\w+)\"")
SIBLING_IMPORT = re.compile(r"from \"\./(\w+)\"")
CSS_CLASS = re.compile(r"^\.([\w-]+)", re.M)


def route_of(function: ast.FunctionDef) -> str:
    """The method and path of a route handler, or nothing for a plain function."""
    for decorator in function.decorator_list:
        if not (isinstance(decorator, ast.Call) and isinstance(decorator.func, ast.Attribute)):
            continue
        path = decorator.args[0] if decorator.args else None
        route = path.value if isinstance(path, ast.Constant) else None
        if decorator.func.attr in ROUTE_METHODS and isinstance(route, str):
            return f" [{decorator.func.attr.upper()} {route or '/'}]"
    return ""


def python_lines(path: Path) -> list[str]:
    """One line per public function, with its route and docstring; one line of classes."""
    lines: list[str] = []
    classes: list[str] = []
    for node in ast.parse(path.read_text()).body:
        if isinstance(node, ast.ClassDef) and not node.name.startswith("_"):
            classes.append(node.name)
        elif isinstance(node, ast.FunctionDef) and not node.name.startswith("_"):
            docstring = ast.get_docstring(node)
            summary = f" — {docstring.splitlines()[0]}" if docstring else ""
            lines.append(f"    {node.name}:{node.lineno}{route_of(node)}{summary}")
    if classes:
        lines.append(f"    classes: {', '.join(classes)}")
    return lines


def backend_feature(name: str) -> list[str]:
    folder = BACKEND_FEATURES / name.replace("-", "_")
    lines: list[str] = []
    for path in sorted(folder.glob("*.py")):
        entries = python_lines(path)
        if entries:
            lines += [f"  {path.relative_to(ROOT)}", *entries]
    return lines


def frontend_feature(name: str) -> list[str]:
    folder = FRONTEND / "features" / name.replace("_", "-")
    lines = [f"  {folder.relative_to(ROOT)}/"] if folder.is_dir() else []
    for path in sorted(folder.glob("*.ts*")):
        if ".test." not in path.name:
            exports = ", ".join(TS_EXPORT.findall(path.read_text()))
            lines.append(f"    {path.name}: {exports}")
    return lines


def pages() -> list[str]:
    """Each page with the feature and component pieces it arranges."""
    lines = ["# pages (frontend/src/pages)"]
    for path in sorted((FRONTEND / "pages").glob("*.tsx")):
        used = [
            f"{source.removeprefix('features/')}: {', '.join(NAME.findall(names))}"
            for names, source in FEATURE_IMPORT.findall(path.read_text())
            if source.startswith("features/")
        ]
        lines.append(f"  {path.name} uses {'; '.join(used) or 'components only'}")
    return lines


def component_names() -> list[str]:
    names = sorted(path.stem for path in (FRONTEND / "components").glob("*.tsx"))
    return [name for name in names if not name.endswith(".test")]


def components() -> list[str]:
    return [
        "# shared components (frontend/src/components); classes and users: code_map.py components",
        f"  {', '.join(component_names())}",
    ]


def component_users() -> dict[str, list[str]]:
    """Each shared component's name, with the source files that import it."""
    users: dict[str, list[str]] = {}
    for path in sorted(FRONTEND.rglob("*.ts*")):
        if ".test." in path.name:
            continue
        source = path.read_text()
        imported = COMPONENT_IMPORT.findall(source)
        if path.parent.name == "components":
            imported += SIBLING_IMPORT.findall(source)
        for name in set(imported):
            users.setdefault(name, []).append(str(path.relative_to(FRONTEND).with_suffix("")))
    return users


def component_lines() -> list[str]:
    """Each shared component with its CSS module's classes and the files that use it."""
    lines = ["# shared components (frontend/src/components): classes — used by"]
    users = component_users()
    for name in component_names():
        styles = FRONTEND / "components" / f"{name}.module.css"
        found = CSS_CLASS.findall(styles.read_text()) if styles.exists() else []
        classes = " ".join(f".{each}" for each in dict.fromkeys(found))
        lines.append(f"  {name}: {classes or '-'} — {', '.join(users.get(name, [])) or 'nothing'}")
    return lines


def feature_names() -> list[str]:
    backend = {path.name for path in BACKEND_FEATURES.iterdir() if (path / "service.py").exists()}
    frontend = {path.name.replace("-", "_") for path in (FRONTEND / "features").iterdir()}
    return sorted(backend | frontend)


def main() -> int:
    if sys.argv[1:] == ["components"]:
        sys.stdout.write("\n".join(component_lines()) + "\n")
        return 0
    wanted = [arg.replace("-", "_") for arg in sys.argv[1:]]
    for name in wanted or feature_names():
        sys.stdout.write("\n".join([f"# {name}", *backend_feature(name), *frontend_feature(name)]))
        sys.stdout.write("\n")
    if not wanted:
        sys.stdout.write("\n".join([*pages(), *components()]) + "\n")
    sys.stdout.write("MCP tools are in backend/app/mcp/*_tools.py, each named as its route.\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
