import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { DimensionPlacementSolver } from "../src/index"

test("places dimensions from group anchor_position when anchor differs from center", () => {
  const elements: AnyCircuitElement[] = [
    {
      type: "pcb_board",
      pcb_board_id: "pcb_board_0",
      center: { x: 0, y: 0 },
      thickness: 1.4,
      num_layers: 2,
      material: "fr4",
      outline: [
        { x: -20, y: -15 },
        { x: 20, y: -15 },
        { x: 20, y: 15 },
        { x: -20, y: 15 },
      ],
    },
    {
      type: "pcb_group",
      pcb_group_id: "pcb_group_0",
      source_group_id: "source_group_0",
      center: { x: 0, y: 0 },
      anchor_position: { x: -10, y: 10 },
      anchor_alignment: "top_left",
      width: 20,
      height: 20,
      pcb_component_ids: ["pcb_component_0"],
    },
    {
      type: "pcb_component",
      pcb_component_id: "pcb_component_0",
      source_component_id: "source_component_0",
      center: { x: -6, y: 7 },
      layer: "top",
      rotation: 0,
      width: 2,
      height: 1,
      obstructs_within_bounds: true,
      pcb_group_id: "pcb_group_0",
      position_mode: "relative_to_group_anchor",
      positioned_relative_to_pcb_group_id: "pcb_group_0",
      display_offset_x: "4mm",
      display_offset_y: "-3mm",
    },
  ]

  const solver = new DimensionPlacementSolver(elements)
  solver.solve()
  const dimensions = solver.getOutput()

  expect(dimensions).toHaveLength(2)
  expect(dimensions[0]).toMatchObject({
    from: { x: -10, y: 10 },
    to: { x: -6, y: 10 },
    x_offset: 4,
  })
  expect(dimensions[1]).toMatchObject({
    from: { x: -6, y: 10 },
    to: { x: -6, y: 7 },
    y_offset: -3,
  })
})
