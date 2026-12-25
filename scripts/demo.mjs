import EmbeddedPostgres from "embedded-postgres";
import {existsSync,readFileSync,writeFileSync} from "node:fs";
import {spawn} from "node:child_process";
import {randomBytes} from "node:crypto";

const databaseDir = ".demo-db-v1";
if (!existsSync(".demo-password")) writeFileSync(".demo-password",randomBytes(20).toString("hex"),{mode:0o600});
const password = readFileSync(".demo-password","utf8");
const port = 55432;
const server = new EmbeddedPostgres({
  databaseDir, port, user:"postgres", password, persistent:true, autoRehydrateSymlinks:true,
  postgresFlags:["-h","127.0.0.1"],
});

function run(command, ...args) {
  return new Promise((resolve,reject) => {
    const task = spawn(command,args,{stdio:"inherit",shell:process.platform === "win32"});
    task.on("error",reject);
    task.on("exit",(code,signal) => code && !signal ? reject(new Error(command + " failed")) : resolve());
  });
}

if (!existsSync(databaseDir + "/PG_VERSION")) await server.initialise();
await server.start();
try {
  process.env.DATABASE_URL = "postgresql://postgres:" + password + "@127.0.0.1:" + port + "/postgres";
  process.env.DIRECT_URL = process.env.DATABASE_URL;
  process.env.BLOG_LOCAL_DEMO = "1";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "";
  await run("prisma","migrate","deploy");
  await run("tsx","prisma/seed.ts");
  await run("next","dev","--hostname","127.0.0.1");
} finally {
  await server.stop();
}
