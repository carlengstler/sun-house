# Run inside Blender (tools/export-models.js does this for you):
# exports the open .blend to the game's model file with the settings the game needs.
import bpy, re, sys

out = sys.argv[sys.argv.index("--") + 1]
def key(name):  # "Roof_window.001" -> "roofwindow", the same way the game reads names
    return re.sub(r"[^a-z]", "", name.split(".")[0].lower())

tiles = [o for o in bpy.data.objects if key(o.name).startswith("tile") and not (o.parent and key(o.parent.name).startswith("tile"))]
for t in tiles:
    parts = [c.name for c in t.children_recursive if key(c.name) in ("window", "roofwindow")]
    print(f"Tile found: {t.name} -> " + (", ".join(parts) or "no windows"))
if len(tiles) != 4:
    print(f"WARNING: found {len(tiles)} tiles; the house needs exactly 4 objects named 'Tile ...'")
loose = [o.name for o in bpy.data.objects if key(o.name) in ("window", "roofwindow") and not any(o in t.children_recursive for t in tiles)]
if loose:
    print("WARNING: not parented to a tile, so not scored: " + ", ".join(loose))
if not bpy.data.objects.get("Sun"):
    print("WARNING: no object named 'Sun'; the light will come from the default direction")

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format='GLB',
    export_extras=True,
    export_yup=True,
    export_apply=True,      # apply modifiers (bevels, arrays, mirrors ...)
    export_cameras=False,
    export_lights=False,
    use_visible=True,       # hidden objects (helpers, references) are left out
)
print("EXPORTED", out)
