# Run inside Blender (tools/export-models.js does this for you):
# exports the open .blend to the game's model file with the settings the game needs.
import bpy, sys

out = sys.argv[sys.argv.index("--") + 1]
tiles = [o for o in bpy.data.objects if isinstance(o.get("sides"), str)]
print(f"Tiles found: {len(tiles)} -> " + ", ".join(f'{o.name} ({o["sides"]})' for o in tiles))
if len(tiles) != 4:
    print("WARNING: the house needs exactly 4 objects with a 'sides' custom property")
if not bpy.data.objects.get("Sun"):
    print("WARNING: no object named 'Sun'; the light will come from the default direction")

bpy.ops.export_scene.gltf(
    filepath=out,
    export_format='GLB',
    export_extras=True,     # custom properties: room, sides, pv
    export_yup=True,
    export_apply=True,      # apply modifiers (bevels, arrays, mirrors ...)
    export_cameras=False,
    export_lights=False,
    use_visible=True,       # hidden objects (helpers, references) are left out
)
print("EXPORTED", out)
