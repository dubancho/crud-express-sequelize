import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Database, KeyRound, Monitor, Server, Workflow } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Accent, Rich } from '../../components/Rich';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { useStudio } from '../../lib/studio';
import { ChapterHeading, Fact } from './ChapterHeading';
import { useChapterProgress } from './useChapterProgress';

interface Column {
  name: string;
  type: string;
  flags?: string;
  key?: boolean;
}

const TABLES: { name: 'programs' | 'inquiries'; columns: Column[] }[] = [
  {
    name: 'programs',
    columns: [
      { name: 'id', type: 'INTEGER', flags: 'PK · AUTOINCREMENT', key: true },
      { name: 'number', type: 'VARCHAR(2)', flags: 'NOT NULL · UNIQUE' },
      { name: 'title', type: 'VARCHAR(80)', flags: 'NOT NULL' },
      { name: 'icon_url', type: 'VARCHAR(500)', flags: 'NOT NULL' },
      { name: 'items', type: 'JSON', flags: "DEFAULT '[]'" },
      { name: 'link_url', type: 'VARCHAR(500)', flags: 'NULL' },
      { name: 'created_at', type: 'DATETIME' },
      { name: 'updated_at', type: 'DATETIME' },
    ],
  },
  {
    name: 'inquiries',
    columns: [
      { name: 'id', type: 'INTEGER', flags: 'PK · AUTOINCREMENT', key: true },
      { name: 'name', type: 'VARCHAR(80)', flags: 'NOT NULL' },
      { name: 'email', type: 'VARCHAR(160)', flags: 'NOT NULL' },
      { name: 'discipline', type: 'VARCHAR(20)', flags: 'NOT NULL' },
      { name: 'message', type: 'TEXT', flags: 'NOT NULL' },
      { name: 'status', type: 'VARCHAR(10)', flags: "DEFAULT 'new' · INDEX" },
      { name: 'created_at', type: 'DATETIME' },
      { name: 'updated_at', type: 'DATETIME' },
    ],
  },
];

const FLOW = [
  { icon: Monitor, name: 'React' },
  { icon: Server, name: 'Express 5' },
  { icon: Workflow, name: 'Sequelize' },
  { icon: Database, name: 'SQLite' },
];

function Row({ column, at, progress }: { column: Column; at: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [at - 0.03, at], [0, 1]);
  const x = useTransform(progress, [at - 0.03, at], [-10, 0]);
  return (
    <motion.li style={{ opacity, x }} className="grid grid-cols-[1fr_auto] gap-3 border-t border-white/5 px-4 py-1.5 font-mono text-[11px]">
      <span className="flex items-center gap-1.5 truncate text-primary/90">
        {column.key && <KeyRound className="h-3 w-3 text-[#C8B58E]" />}
        {column.name}
      </span>
      <span className="text-right text-gray-500">
        {column.type}
        {column.flags && <span className="hidden text-gray-600 xl:inline"> · {column.flags}</span>}
      </span>
    </motion.li>
  );
}

function FlowNode({ node, detail, i, progress }: { node: (typeof FLOW)[number]; detail: string; i: number; progress: MotionValue<number> }) {
  const at = 0.72 + i * 0.07;
  const bg = useTransform(progress, [at - 0.03, at], ['rgba(255,255,255,0.04)', 'rgba(222,219,200,1)']);
  const color = useTransform(progress, [at - 0.03, at], ['rgba(222,219,200,0.6)', 'rgba(0,0,0,1)']);
  const Icon = node.icon;
  return (
    <li className="relative z-10 flex flex-col items-center text-center">
      <motion.span style={{ backgroundColor: bg, color }} className="flex h-11 w-11 items-center justify-center rounded-full">
        <Icon className="h-4 w-4" />
      </motion.span>
      <span className="mt-2 text-xs" style={{ color: PRIMARY }}>
        {node.name}
      </span>
      <span className="text-[10px] text-gray-500">{detail}</span>
    </li>
  );
}

/** Chapter 04: the tables the ORM created, and the full round trip of a request. */
export function DatabaseChapter() {
  const { ref, progress, enter } = useChapterProgress<HTMLElement>();
  const { programs, programsSource, isAdmin } = useStudio();
  const { t } = useI18n();
  const c = t.stack.database;
  const [inquiryCount, setInquiryCount] = useState<number | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      setInquiryCount(null);
      return;
    }
    api
      .listInquiries({ page: 1 })
      .then((r) => setInquiryCount(r.meta.total))
      .catch(() => setInquiryCount(null));
  }, [isAdmin]);

  const line = useTransform(progress, [0.72, 0.93], [0, 1]);
  const flowOpacity = useTransform(progress, [0.62, 0.7], [0, 1]);

  return (
    <section id="stack-database" ref={ref} className="relative bg-black lg:h-[260vh]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-10 lg:sticky lg:px-24 lg:top-0 lg:h-screen lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:py-0">
        <div>
          <ChapterHeading
            index="04"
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

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <Fact progress={enter} at={0.72} label={c.facts.engine} value="SQLite 3" />
            <Fact progress={enter} at={0.78} label={c.facts.driver} value="sqlite3 (Node)" />
            <Fact progress={enter} at={0.84} label={c.facts.tables} value="programs · inquiries · mock_coffees" />
            <Fact
              progress={enter}
              at={0.9}
              label={c.facts.programsNow}
              value={programsSource === 'api' ? c.facts.rows(programs.length) : '…'}
            />
            <Fact
              progress={enter}
              at={0.96}
              label={c.facts.inquiriesNow}
              value={inquiryCount !== null ? c.facts.rows(inquiryCount) : c.facts.signIn}
            />
            <Fact progress={enter} at={1} label={c.facts.createdBy} value="sequelize.sync()" />
          </div>
        </div>

        <div className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-2">
            {TABLES.map((table, t) => (
              <div key={table.name} className="overflow-hidden rounded-2xl bg-[#212121]">
                <div className="flex items-baseline justify-between px-4 py-3">
                  <p className="font-mono text-sm" style={{ color: PRIMARY }}>
                    {table.name}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-gray-500">{c.notes[table.name]}</p>
                </div>
                <ul>
                  {table.columns.map((column, c) => (
                    <Row key={column.name} column={column} progress={progress} at={0.12 + t * 0.22 + c * 0.025} />
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <motion.div style={{ opacity: flowOpacity }} className="mt-8">
            <p className="mb-4 text-xs text-gray-500">{c.flowTitle}</p>
            <ol className="relative grid grid-cols-4 gap-2">
              <span className="absolute left-[12.5%] right-[12.5%] top-[22px] h-px bg-white/10" aria-hidden>
                <motion.span className="absolute inset-0 origin-left bg-primary/70" style={{ scaleX: line }} />
              </span>
              {FLOW.map((node, i) => (
                <FlowNode key={node.name} node={node} detail={c.flow[i]} i={i} progress={progress} />
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
