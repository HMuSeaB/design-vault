"""Shared signature section wrappers for Design Vault demo builders."""

from string import Template


def _sig_wrap(title, note, inner, tok, grid=False):
    """One signature section: heading, note, and a card holding the demo.

    Only motions, names, colours, and keyframes from the style's own
    DESIGN.md are used; nothing is invented for a style that has none.
    """
    # Finding 5: his stage is a centered square (320px in his repo),
    # scaled up here. Single-toy signatures get a square stage;
    # multi-cell grids get a centered column whose cells are square.
    stage = "sig-stage-grid" if grid else "sig-stage"
    return Template("""  <section>
    <h2>Signature: $title</h2>
    <p style="color: $dim; font-size: 14px; margin: 0 0 16px;">$note</p>
    <div class="$stage" style="background: $card; color: $tcol; border-radius: $crad; padding: $cpad;">$inner</div>
  </section>
""").substitute(title=title, note=note, inner=inner, dim=tok["dim"],
                card=tok["card"], tcol=tok["text_on_card"],
                crad=tok["card_radius"], cpad=tok["card_padding"],
                stage=stage)


def _sig_section(title, note, inner, tok, grid=False):
    """Signature section built without string.Template (embedded JS may
    contain $ and braces). Mirrors _sig_wrap's markup exactly."""
    stage = "sig-stage-grid" if grid else "sig-stage"
    return (
        "  <section>\n"
        f"    <h2>Signature: {title}</h2>\n"
        f'    <p style="color: {tok["dim"]}; font-size: 14px; margin: 0 0 16px;">{note}</p>\n'
        f'    <div class="{stage}" style="background: {tok["card"]}; color: {tok["text_on_card"]}; border-radius: {tok["card_radius"]}; padding: {tok["card_padding"]};">{inner}</div>\n'
        "  </section>\n"
    )
