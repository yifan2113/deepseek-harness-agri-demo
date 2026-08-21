# 农业机器人 Agent Demo

[English](README.md) | 中文

这个 demo 演示如何在 DeepSeek Harness 中通过原生插件注册农业机器人工具，让大模型根据农业作业任务主动调用工具并组织流程。

当前 demo 是第一阶段验证版本：所有工具都返回模拟数据，不连接 ROS、仿真器、数据库或真实机器人，也不会下发任何真实控制指令。

## Demo 做了什么

插件文件：

```text
scratch-plugin/src/agri-demo.ts
```

这个插件向 Harness 注册了 4 个模型可调用工具：

| 工具名 | 作用 |
|---|---|
| `get_robot_status` | 获取模拟机器人状态，例如电量、位置、作业模式、安全状态 |
| `get_field_map` | 获取模拟农田地图，例如作物类型、作物行、作业区域、障碍物 |
| `plan_weeding_path` | 根据机器人和农田信息生成模拟除草路径 |
| `start_weeding_task` | 启动模拟除草任务，只返回 mock task，不控制真实机器人 |

加载插件的 patch 文件：

```text
scratch-plugin/cordis.yml
```

它把 `scratch-plugin/src/agri-demo.ts` 插入到 Web profile 的插件树中。

## 如何运行

在仓库根目录运行：

```sh
pnpm dsh web --patch ./scratch-plugin/cordis.yml
```

然后打开：

```text
http://127.0.0.1:3080
```

在 Web UI 输入：

```text
You are an agricultural robot scheduling agent. Use robot-1 to perform weeding in field-A. Before starting, check robot status, read the field map, plan a weeding path, and then start the simulated task.
```

## 预期效果

模型应该根据用户任务和工具描述，依次调用这些工具：

```text
get_robot_status(robotId="robot-1")
get_field_map(fieldId="field-A")
plan_weeding_path(robotId="robot-1", fieldId="field-A")
start_weeding_task(robotId="robot-1", pathId="field-A-robot-1-weeding-path-001")
```

最终回答应包含类似信息：

```text
robot-1 当前空闲，电量 82%，安全状态 ok。
field-A 是玉米地，包含 8 行作物和若干障碍物。
除草路径已规划，预计 38 分钟，覆盖率约 96%。
模拟除草任务已启动。该 demo 没有向真实机器人发送命令。
```

## 这个 demo 验证了什么

这个 demo 验证的是智能体调度闭环：

```text
用户提出农业作业任务
  -> 模型理解任务
  -> 模型选择农业工具
  -> Harness 执行工具
  -> 工具结果返回给模型
  -> 模型继续组织下一步流程
  -> 输出最终作业结果
```

后续可以把这些 mock 工具替换为真实能力：

```text
get_robot_status      -> 接 ROS2 / 机器人状态服务
get_field_map         -> 接地图服务 / 农田数据库
plan_weeding_path     -> 接路径规划算法
start_weeding_task    -> 接任务调度系统，并加入人工审批和安全策略
```
