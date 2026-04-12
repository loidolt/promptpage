"""Built-in page size presets."""

from promptpage.specs.page_spec import PageSpec

PRESETS: dict[str, PageSpec] = {
    "a4_portrait": PageSpec(
        name="A4 Portrait", width=210, height=297,
        margin_top=20, margin_bottom=20, margin_left=20, margin_right=20,
    ),
    "a4_landscape": PageSpec(
        name="A4 Landscape", width=297, height=210,
        margin_top=15, margin_bottom=15, margin_left=20, margin_right=20,
    ),
    "a5_portrait": PageSpec(
        name="A5 Portrait", width=148, height=210,
        margin_top=15, margin_bottom=15, margin_left=15, margin_right=15,
    ),
    "a5_landscape": PageSpec(
        name="A5 Landscape", width=210, height=148,
        margin_top=12, margin_bottom=12, margin_left=15, margin_right=15,
    ),
    "letter_portrait": PageSpec(
        name="US Letter Portrait", width=215.9, height=279.4,
        margin_top=19, margin_bottom=19, margin_left=19, margin_right=19,
    ),
    "half_letter": PageSpec(
        name="Half Letter", width=139.7, height=215.9,
        margin_top=12, margin_bottom=12, margin_left=12, margin_right=12,
    ),
    "pocket": PageSpec(
        name="Pocket", width=89, height=140,
        margin_top=8, margin_bottom=8, margin_left=8, margin_right=8,
    ),
    "b5_portrait": PageSpec(
        name="B5 Portrait", width=176, height=250,
        margin_top=15, margin_bottom=15, margin_left=15, margin_right=15,
    ),
    "b6_portrait": PageSpec(
        name="B6 Portrait", width=125, height=176,
        margin_top=10, margin_bottom=10, margin_left=10, margin_right=10,
    ),
    "travelers_regular": PageSpec(
        name="Traveler's Regular", width=110, height=210,
        margin_top=10, margin_bottom=10, margin_left=10, margin_right=10,
    ),
    "travelers_passport": PageSpec(
        name="Traveler's Passport", width=89, height=124,
        margin_top=8, margin_bottom=8, margin_left=8, margin_right=8,
    ),
}


def get_preset(name: str) -> PageSpec:
    """Look up a preset by name. Case-insensitive, accepts hyphens or underscores."""
    key = name.lower().replace("-", "_").replace(" ", "_")
    if key not in PRESETS:
        available = ", ".join(sorted(PRESETS.keys()))
        raise ValueError(f"Unknown preset '{name}'. Available: {available}")
    return PRESETS[key]


def list_presets() -> list[str]:
    return sorted(PRESETS.keys())
