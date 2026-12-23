#!/usr/bin/env node
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const toolDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(toolDirectory, "..", "..", "..", "..");
const resultRoot = path.join(projectRoot, "解析", "证据", "核验", "结果");

function parseArguments(argv) {
  let installRoot =
    process.env.DSH_TAVERN_APP ||
    path.join(os.homedir(), ".dsh-tavern", "apps", "dsh-tavern");
  let noWrite = false;
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--install-root") {
      installRoot = argv[++index] || "";
    } else if (argv[index] === "--no-write") {
      noWrite = true;
    } else {
      throw new Error(`不认识的参数：${argv[index]}`);
    }
  }
  if (!installRoot) throw new Error("缺少安装目录");
  return { installRoot: path.resolve(installRoot), noWrite };
}

function moduleUrl(installRoot, relativePath) {
  return pathToFileURL(path.join(installRoot, relativePath)).href;
}

async function installIdentity(installRoot) {
  const packageJson = JSON.parse(
    await readFile(path.join(installRoot, "package.json"), "utf8"),
  );
  const release = JSON.parse(
    await readFile(
      path.join(installRoot, ".dsh-tavern-release.json"),
      "utf8",
    ),
  );
  const version = String(packageJson.version || "");
  const commit = String(release.commit || "");
  if (!version || !commit) throw new Error("安装目录缺少版本号或提交记录");
  return { version, commit };
}

const checks = [
  {
    id: "card-stage.constants",
    name: "卡片 HTML 层扩展名、版本和 2 MiB 上限",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/card-stage.js")
      );
      assert.equal(module.CARD_STAGE_EXTENSION, "dsh_stage");
      assert.equal(module.CARD_STAGE_VERSION, 1);
      assert.equal(module.CARD_STAGE_MAX_HTML, 2 * 1024 * 1024);
    },
  },
  {
    id: "card-stage.projection",
    name: "区域过滤、接管模式、宽度夹取和超限停用",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/card-stage.js")
      );
      const layers = module.projectCardStage({
        dsh_stage: {
          html: "<main>ok</main>",
          regions: ["hud", "unknown", "backdrop"],
          hudWidth: 999,
        },
      });
      assert.equal(layers.mode, "layers");
      assert.deepEqual(layers.regions, ["hud", "backdrop"]);
      assert.equal(layers.hudWidth, 560);

      const takeover = module.projectCardStage({
        dsh_stage: {
          html: "<main>ok</main>",
          mode: "takeover",
          regions: ["hud"],
          hudWidth: 100,
        },
      });
      assert.deepEqual(takeover.regions, ["takeover"]);
      assert.equal(takeover.hudWidth, 200);

      const oversized = module.projectCardStage({
        dsh_stage: { html: "x".repeat(module.CARD_STAGE_MAX_HTML + 1) },
      });
      assert.equal(oversized.html, "");
      assert.deepEqual(oversized.regions, []);
      assert.equal(oversized.warnings.length, 1);
    },
  },
  {
    id: "card-pages.validation",
    name: "卡页面接受最小声明并拒绝超量、未知字段和错误开局页",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/card-status-panel.js")
      );
      const minimal = [{ id: "status", label: "状态", html: "<p>ok</p>" }];
      assert.equal(module.validateCardPages(minimal), minimal);

      assert.throws(
        () =>
          module.validateCardPages(
            Array.from({ length: 9 }, (_, index) => ({
              id: `page-${index}`,
              label: "页",
              html: "<p>ok</p>",
            })),
          ),
        (error) => error.code === "CARD_PAGES_INVALID",
      );
      assert.throws(
        () =>
          module.validateCardPages([
            { id: "status", label: "状态", html: "<p>ok</p>", extra: true },
          ]),
        (error) => error.code === "CARD_PAGES_INVALID",
      );
      assert.throws(
        () =>
          module.validateCardPages([
            { id: "opening", label: "开局", html: "<p>ok</p>", opening: true },
          ]),
        (error) => error.code === "CARD_PAGES_INVALID",
      );
    },
  },
  {
    id: "plugin.manifest",
    name: "宿主插件接口总版本和清单必填项",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/plugin-manifest.js")
      );
      assert.equal(module.TAVERN_PLUGIN_API_VERSION, 8);
      assert.equal(
        module.pluginManifestProblem({ name: "example", version: "1.0.0" }),
        "",
      );
      assert.notEqual(module.pluginManifestProblem({ name: "", version: "1" }), "");
    },
  },
  {
    id: "plugin.game-mode.window",
    name: "玩法文档的撤销回合和总帧窗口",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/plugin-game-mode.js")
      );
      assert.equal(module.UNDO_TURNS, 30);
      assert.equal(module.MAX_FRAMES, 31);
    },
  },
  {
    id: "mvu.limits",
    name: "MVU 范围、meter 和 maxStep 校验",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/mvu-limits.js")
      );
      assert.deepEqual(module.parseMeter("2/3"), { current: 2, cap: 3 });
      assert.equal(module.parseMeter("2"), null);

      const valid = module.validateMvuLimits({
        hp: 1,
        speed: 1,
        $meta: {
          limits: {
            hp: { min: 0, max: 10 },
            speed: { maxStep: 2 },
          },
        },
      });
      assert.deepEqual(valid.errors, []);
      assert.equal(valid.normalized.length, 2);

      const conflicting = module.validateMvuLimits({
        energy: "1/3",
        $meta: {
          limits: {
            energy: { meter: true, values: ["1/3"] },
          },
        },
      });
      assert.equal(conflicting.errors.length, 1);
      assert.match(conflicting.errors[0].message, /不能写 values/);
    },
  },
  {
    id: "mvu.panel-derived",
    name: "派生节点可选开启面板保存重算并校验依赖",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/mvu-derived-graph.js")
      );
      const { nodeMap } = module.normalizeDerivedSpec({
        "/结果": {
          deps: ["/输入"],
          compute: ({ get }) => get("/输入") * 2,
          onPanelEdit: true,
        },
      });
      assert.deepEqual(nodeMap.get("/结果").deps, ["/输入"]);
      assert.equal(nodeMap.get("/结果").onPanelEdit, true);
      assert.throws(
        () =>
          module.normalizeDerivedSpec({
            "/结果": { compute: () => 1, onPanelEdit: true },
          }),
        /需要声明 deps/,
      );
    },
  },
  {
    id: "worldbook.channels",
    name: "世界书只保留 prefix 和 tail，旧值回退 prefix",
    async run(installRoot) {
      const module = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/worldbook-channel.js")
      );
      assert.deepEqual(module.WORLD_BOOK_CHANNELS, ["prefix", "tail"]);
      assert.equal(
        module.worldBookChannel({
          extensions: { tavern_channel: "tail" },
        }),
        "tail",
      );
      assert.equal(
        module.worldBookChannel({
          extensions: { tavern_channel: "auto" },
        }),
        "prefix",
      );
    },
  },
  {
    id: "worldbook.placement",
    name: "只有常驻条目读取注入位置，非常驻条目进入尾部",
    async run(installRoot) {
      const channel = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/worldbook-channel.js")
      );
      const placement = await import(
        moduleUrl(installRoot, "tavern-plugin/lib/domain/worldbook-placement.js")
      );
      const auto = await import(
        moduleUrl(
          installRoot,
          "tavern-plugin/lib/domain/worldbook-auto-injection.js",
        )
      );
      assert.equal(auto.MAX_ENTRIES, 5);

      const result = placement.worldbookPlacement(
        [
          {
            ref: "constant-prefix",
            constant: true,
            channel: "prefix",
            content: "头部",
          },
          {
            ref: "constant-tail",
            constant: true,
            channel: "tail",
            content: "尾部",
          },
          {
            ref: "triggered-tail",
            constant: false,
            channel: "tail",
            content: "动态",
          },
        ],
        [],
      );
      assert.deepEqual([...result.prefixRefs], ["constant-prefix"]);
      assert.deepEqual(
        [...result.foregroundRefs].sort(),
        ["constant-tail", "triggered-tail"],
      );
      assert.equal(channel.worldBookChannel({ channel: "prefix" }), "prefix");
    },
  },
  {
    id: "worldbook.skills",
    name: "世界书 Skill 提取目录描述并挂接参考条目",
    async run(installRoot) {
      const module = await import(
        moduleUrl(
          installRoot,
          "tavern-plugin/lib/domain/worldbook-skill-entries.js",
        )
      );
      assert.deepEqual(
        module.parseWorldbookSkillTag({ comment: "[skill] 测试角色" }),
        { kind: "skill", name: "测试角色" },
      );
      const skills = module.extractWorldbookSkills({
        view: {
          entries: [
            {
              ref: "skill-1",
              comment: "[skill] 测试角色",
              keys: ["角色出场时加载"],
              content: "主设定正文",
              enabled: true,
              constant: false,
            },
            {
              ref: "ref-1",
              comment: "[skill-ref:测试角色] 补充设定",
              keys: [],
              content: "补充设定正文",
              enabled: true,
              constant: false,
            },
          ],
        },
      });
      assert.equal(skills.length, 1);
      assert.equal(skills[0].description, "角色出场时加载");
      assert.equal(skills[0].content, "主设定正文");
      assert.equal(skills[0].references.length, 1);
      assert.equal(skills[0].references[0].path, "补充设定");
      assert.equal(skills[0].references[0].content, "补充设定正文");
    },
  },
];

function markdownEscape(value) {
  return String(value || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

async function main() {
  const { installRoot, noWrite } = parseArguments(process.argv.slice(2));
  const identity = await installIdentity(installRoot);
  const rows = [];
  for (const check of checks) {
    try {
      await check.run(installRoot);
      rows.push({ ...check, status: "通过", detail: "" });
    } catch (error) {
      rows.push({
        ...check,
        status: "失败",
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }
  const failures = rows.filter((row) => row.status === "失败");
  const lines = [
    "# 源码行为断言",
    "",
    `当前安装：\`dsh-profile-tavern ${identity.version}\``,
    `安装提交：\`${identity.commit}\``,
    "检查对象：当前安装包中可直接导入的纯模块；不读取用户设置、对局、密钥或网络，不启动浏览器。",
    "",
    `结果：通过 ${rows.length - failures.length} 项，失败 ${failures.length} 项。`,
    "",
    "| 断言 | 内容 | 状态 | 失败信息 |",
    "|---|---|---|---|",
    ...rows.map(
      (row) =>
        `| \`${markdownEscape(row.id)}\` | ${markdownEscape(row.name)} | ${row.status} | ${markdownEscape(row.detail) || "—"} |`,
    ),
    "",
  ];
  const report = lines.join("\n");
  console.log(report);

  if (!noWrite) {
    const outputRoot = path.join(
      resultRoot,
      `${identity.version}-${identity.commit.slice(0, 8)}`,
    );
    await mkdir(outputRoot, { recursive: true });
    const outputPath = path.join(outputRoot, "行为断言.md");
    await writeFile(outputPath, report, "utf8");
    console.error(`结果写入 ${outputPath}`);
  }
  process.exitCode = failures.length ? 1 : 0;
}

await main();
