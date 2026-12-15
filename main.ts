// Twin Harbor 的打包入口：把游戏与截图复制到输出目录，并生成 dossier.json。
// 只用 Node 22 标准库；dossier 的构建规则由 vendor 模块负责，这里只传上限。

import { cp, mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

// 本文件所在目录就是项目根目录，game/ 与 screenshots/ 都在它下面。
const projectDir = import.meta.dirname;

// 输出位置可由环境变量指定，未指定时落到平台约定的 /output。
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// 各类产物的体积上限：文本、截图张数与单张大小、游戏文件数与总大小、单条路径长度。
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// 判断某个路径是否存在；不存在返回 false，其余错误照常抛出。
async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw err;
  }
}

async function main(): Promise<void> {
  await mkdir(outputDir, { recursive: true });

  // 游戏本体整目录递归复制，保留相对结构。
  await cp(path.join(projectDir, "game"), path.join(outputDir, "game"), {
    recursive: true,
  });

  // 截图是可选的：有才复制，没有就跳过，不报错。
  const screenshotsDir = path.join(projectDir, "screenshots");
  if (await exists(screenshotsDir)) {
    await cp(screenshotsDir, path.join(outputDir, "screenshots"), {
      recursive: true,
    });
  }

  // 让 vendor 按上限校验并组装 dossier，返回值是字节数组，直接写出。
  const dossier = await buildDossier(outputDir, caps);
  await writeFile(path.join(outputDir, "dossier.json"), dossier);

  console.log(`Twin Harbor 打包完成，产物已写入 ${outputDir}`);
}

try {
  await main();
} catch (err) {
  if (err instanceof DossierError) {
    // 校验类错误属于预期内的失败：打印原因并以非零码退出，不抛栈。
    console.error(err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
