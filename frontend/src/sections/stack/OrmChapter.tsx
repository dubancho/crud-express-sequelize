import { motion, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { Accent, Rich } from '../../components/Rich';
import { useI18n } from '../../lib/i18n';
import { ChapterHeading } from './ChapterHeading';
import { CodeBlock } from './CodeBlock';
import { useChapterProgress } from './useChapterProgress';

const MODEL = `// backend/src/modules/programs/program.model.ts
Program.init(
  {
    id:      { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    number:  { type: DataTypes.STRING(2), allowNull: false, unique: true },
    title:   { type: DataTypes.STRING(80), allowNull: false },
    iconUrl: { type: DataTypes.STRING(500), allowNull: false },
    items:   { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    linkUrl: { type: DataTypes.STRING(500), allowNull: true, defaultValue: null },
  },
  { sequelize, tableName: 'programs', modelName: 'Program' },
);`;

const SQL = `CREATE TABLE IF NOT EXISTS programs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  number     VARCHAR(2) NOT NULL UNIQUE,
  title      VARCHAR(80) NOT NULL,
  icon_url   VARCHAR(500) NOT NULL,
  items      JSON NOT NULL DEFAULT '[]',
  link_url   VARCHAR(500) DEFAULT NULL,
  created_at DATETIME,
  updated_at DATETIME
);`;

const MAPPINGS = [
  { method: 'Program.findAndCountAll({ limit, offset })', sql: 'SELECT … FROM programs LIMIT 20 OFFSET 0' },
  { method: 'Program.create(input)', sql: "INSERT INTO programs (number, title, …) VALUES ('04', …)" },
  { method: 'row.update(changes)', sql: "UPDATE programs SET title = '…', updated_at = … WHERE id = 4" },
  { method: 'Program.destroy({ where: { id } })', sql: 'DELETE FROM programs WHERE id = 4' },
];

function Mapping({ m, op, i, progress }: { m: (typeof MAPPINGS)[number]; op: string; i: number; progress: MotionValue<number> }) {
  const at = 0.72 + i * 0.05;
  const opacity = useTransform(progress, [at - 0.05, at], [0, 1]);
  const x = useTransform(progress, [at - 0.05, at], [-16, 0]);
  return (
    <motion.li style={{ opacity, x }} className="grid grid-cols-[76px_1fr] gap-3 border-t border-white/10 py-2.5">
      <span className="text-xs text-primary">{op}</span>
      <span className="min-w-0">
        <code className="block truncate font-mono text-[11px] text-primary/90">{m.method}</code>
        <code className="block truncate font-mono text-[11px] text-gray-500">→ {m.sql}</code>
      </span>
    </motion.li>
  );
}

/** Chapter 02: the model is written once; Sequelize turns it into the table and the queries. */
export function OrmChapter() {
  const { ref, progress, enter } = useChapterProgress<HTMLElement>();
  const { t } = useI18n();
  const c = t.stack.orm;
  const arrowOpacity = useTransform(progress, [0.4, 0.46], [0.15, 1]);
  const arrowY = useTransform(progress, [0.4, 0.46], [-8, 0]);
  const sqlLabel = useTransform(progress, [0.42, 0.48], [0, 1]);

  return (
    <section id="stack-orm" ref={ref} className="relative bg-black lg:h-[280vh]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 lg:sticky lg:px-24 lg:top-0 lg:h-screen lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:py-0">
        <div>
          <ChapterHeading
            index="02"
            eyebrow={c.eyebrow}
            progress={enter}
            title={<Accent value={c.title} />}
          >
            {c.body.map((paragraph) => (
              <p key={paragraph}>
                <Rich text={paragraph} />
              </p>
            ))}
          </ChapterHeading>

          <ul className="mt-8">
            {MAPPINGS.map((m, i) => (
              <Mapping key={m.method} m={m} op={c.ops[i]} i={i} progress={progress} />
            ))}
          </ul>
        </div>

        <div className="min-w-0 space-y-3">
          <CodeBlock code={MODEL} lang="ts" title={c.modelTitle} reveal={{ progress, start: 0.12, end: 0.4 }} />
          <motion.div style={{ opacity: arrowOpacity, y: arrowY }} className="flex items-center gap-3 pl-4 text-xs text-gray-500">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
              <ArrowDown className="h-3.5 w-3.5 text-black" />
            </span>
            <code className="text-primary/80">await sequelize.sync()</code> {c.syncNote}
          </motion.div>
          <motion.div style={{ opacity: sqlLabel }}>
            <CodeBlock code={SQL} lang="sql" title={c.sqlTitle} reveal={{ progress, start: 0.46, end: 0.68 }} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
