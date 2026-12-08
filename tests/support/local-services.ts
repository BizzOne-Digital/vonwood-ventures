/**
 * Local test infrastructure: an in-memory MongoDB and an SMTP catcher.
 * Received emails are written to tests/.mail/*.json for assertions.
 *   npx tsx tests/support/local-services.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import { SMTPServer } from "smtp-server";

const MAIL_DIR = join(process.cwd(), "tests", ".mail");
mkdirSync(MAIL_DIR, { recursive: true });

async function main() {
  const mongo = await MongoMemoryServer.create({ instance: { port: 27099, dbName: "vonwood" } });
  console.log("MongoDB ready:", mongo.getUri());

  const smtp = new SMTPServer({
    secure: false,
    authOptional: false,
    allowInsecureAuth: true,
    disabledCommands: ["STARTTLS"],
    onAuth(auth, _s, cb) {
      cb(null, { user: auth.username });
    },
    onData(stream, session, cb) {
      const chunks: Buffer[] = [];
      stream.on("data", (c: Buffer) => chunks.push(c));
      stream.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf8");
        writeFileSync(
          join(MAIL_DIR, `${Date.now()}.json`),
          JSON.stringify({ from: session.envelope.mailFrom, to: session.envelope.rcptTo, raw }, null, 2)
        );
        cb();
      });
    },
  });
  smtp.listen(2525, "127.0.0.1", () => console.log("SMTP catcher ready on 127.0.0.1:2525"));

  const stop = async () => {
    smtp.close();
    await mongo.stop();
    process.exit(0);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
