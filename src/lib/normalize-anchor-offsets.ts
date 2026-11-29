import type {
  AnyCircuitElement,
  PcbBoard,
  PcbComponent,
  PcbGroup,
  PcbPanel,
} from "circuit-json"

// Represents a positional relationship between two elements
export interface NormalizedAnchorOffset {
  from: { x: number; y: number }
  to: { x: number; y: number }
  offset: { x: string | number; y: string | number }
}

type PcbEle = PcbComponent | PcbGroup | PcbBoard | PcbPanel

export const normalizeAnchorOffsets = (
  elements: AnyCircuitElement[],
): NormalizedAnchorOffset[] => {
  const normalized_offsets: NormalizedAnchorOffset[] = []

  const pcb_elements_with_id = elements.filter(
    (e): e is PcbEle =>
      e.type === "pcb_component" ||
      e.type === "pcb_group" ||
      e.type === "pcb_board" ||
      e.type === "pcb_panel",
  )

  const elements_by_id: Record<string, PcbEle> = {}
  for (const elm of pcb_elements_with_id) {
    if (elm.type === "pcb_component") elements_by_id[elm.pcb_component_id] = elm
    if (elm.type === "pcb_group") elements_by_id[elm.pcb_group_id] = elm
    if (elm.type === "pcb_board") elements_by_id[elm.pcb_board_id] = elm
    if (elm.type === "pcb_panel") elements_by_id[elm.pcb_panel_id] = elm
  }

  for (const elm of pcb_elements_with_id) {
    let parent_id: string | undefined
    let child_id: string | undefined

    if (elm.type === "pcb_component" || elm.type === "pcb_group") {
      if (elm.position_mode === "relative_to_group_anchor") {
        child_id =
          elm.type === "pcb_component" ? elm.pcb_component_id : elm.pcb_group_id
        parent_id =
          elm.positioned_relative_to_pcb_group_id ??
          elm.positioned_relative_to_pcb_board_id
      }
    } else if (elm.type === "pcb_board") {
      if (elm.position_mode === "relative_to_panel_anchor") {
        child_id = elm.pcb_board_id
        const fallback_panel = pcb_elements_with_id.find(
          (e) => e.type === "pcb_panel",
        )
        parent_id = elm.pcb_panel_id ?? fallback_panel?.pcb_panel_id
      }
    }

    if (
      child_id &&
      parent_id &&
      "display_offset_x" in elm &&
      "display_offset_y" in elm &&
      elm.display_offset_x !== undefined &&
      elm.display_offset_y !== undefined
    ) {
      const child = elements_by_id[child_id]
      const parent = elements_by_id[parent_id]

      if (child && parent) {
        const parent_anchor =
          "anchor_position" in parent && parent.anchor_position
            ? parent.anchor_position
            : parent.center
        const child_anchor =
          "anchor_position" in child && child.anchor_position
            ? child.anchor_position
            : child.center
        normalized_offsets.push({
          from: parent_anchor,
          to: child_anchor,
          offset: { x: elm.display_offset_x, y: elm.display_offset_y },
        })
      }
    }
  }

  return normalized_offsets
}
