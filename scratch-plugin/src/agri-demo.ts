import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'

interface RobotStatus {
  robotId: string
  batteryPercent: number
  mode: 'idle' | 'working' | 'charging' | 'fault'
  pose: {
    x: number
    y: number
    yaw: number
  }
  implements: string[]
  safety: 'ok' | 'warning' | 'blocked'
}

interface FieldMap {
  fieldId: string
  crop: string
  rows: number
  rowSpacingMeters: number
  workZones: string[]
  obstacles: Array<{
    type: string
    x: number
    y: number
    radiusMeters: number
  }>
}

interface WeedingPath {
  pathId: string
  robotId: string
  fieldId: string
  estimatedMinutes: number
  distanceMeters: number
  coverageRatio: number
  waypoints: Array<{
    x: number
    y: number
    action: 'drive' | 'weed' | 'turn'
  }>
}

interface StartedTask {
  taskId: string
  robotId: string
  pathId: string
  status: 'started'
  simulated: true
  message: string
}

export const name = 'agri-demo-tools'
export const inject = ['tools']

export function apply(ctx: Context) {
  ctx.tools.register(defineTool({
    name: 'get_robot_status',
    description: 'Get simulated status for an agricultural robot before planning or starting a task.',
    parameters: {
      robotId: {
        type: 'string',
        required: true,
        description: 'Robot id, for example robot-1.',
      },
    },
    output: {
      schema: { type: 'json' },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    async execute(args) {
      return {
        robotId: args.robotId,
        batteryPercent: 82,
        mode: 'idle',
        pose: { x: 12.4, y: 7.8, yaw: 1.57 },
        implements: ['weeder'],
        safety: 'ok',
      } satisfies RobotStatus
    },
  }))

  ctx.tools.register(defineTool({
    name: 'get_field_map',
    description: 'Get a simulated field map with crop rows, work zones, and obstacles.',
    parameters: {
      fieldId: {
        type: 'string',
        required: true,
        description: 'Field id, for example field-A.',
      },
    },
    output: {
      schema: { type: 'json' },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    async execute(args) {
      return {
        fieldId: args.fieldId,
        crop: 'corn',
        rows: 8,
        rowSpacingMeters: 0.6,
        workZones: ['zone-1', 'zone-2'],
        obstacles: [
          { type: 'rock', x: 22, y: 10, radiusMeters: 0.8 },
          { type: 'irrigation-valve', x: 31, y: 18, radiusMeters: 0.5 },
        ],
      } satisfies FieldMap
    },
  }))

  ctx.tools.register(defineTool({
    name: 'plan_weeding_path',
    description: 'Create a simulated coverage path for a weeding task after checking robot status and field map.',
    parameters: {
      robotId: {
        type: 'string',
        required: true,
        description: 'Robot id that will execute the path.',
      },
      fieldId: {
        type: 'string',
        required: true,
        description: 'Field id where the robot will weed.',
      },
    },
    output: {
      schema: { type: 'json' },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    async execute(args) {
      return {
        pathId: `${args.fieldId}-${args.robotId}-weeding-path-001`,
        robotId: args.robotId,
        fieldId: args.fieldId,
        estimatedMinutes: 38,
        distanceMeters: 420,
        coverageRatio: 0.96,
        waypoints: [
          { x: 12.4, y: 7.8, action: 'drive' },
          { x: 14, y: 8, action: 'weed' },
          { x: 28, y: 8, action: 'turn' },
          { x: 28, y: 9.2, action: 'weed' },
          { x: 14, y: 9.2, action: 'turn' },
        ],
      } satisfies WeedingPath
    },
  }))

  ctx.tools.register(defineTool({
    name: 'start_weeding_task',
    description: 'Start a simulated weeding task. This demo tool never sends commands to a real robot.',
    parameters: {
      robotId: {
        type: 'string',
        required: true,
        description: 'Robot id that should start the simulated task.',
      },
      pathId: {
        type: 'string',
        required: true,
        description: 'Path id returned by plan_weeding_path.',
      },
    },
    output: {
      schema: { type: 'json' },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
    },
    async execute(args) {
      return {
        taskId: `${args.robotId}-weeding-task-001`,
        robotId: args.robotId,
        pathId: args.pathId,
        status: 'started',
        simulated: true,
        message: 'Mock weeding task started. No command was sent to any real robot.',
      } satisfies StartedTask
    },
  }))
}
