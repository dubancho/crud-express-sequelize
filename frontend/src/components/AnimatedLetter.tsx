import { motion, useTransform, type MotionValue } from 'framer-motion';

interface Props {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

/** One character whose opacity goes 0.2 → 1 as the scroll progress passes its position. */
export function AnimatedLetter({ char, index, total, progress }: Props) {
  const charProgress = index / total;
  const opacity = useTransform(progress, [charProgress - 0.1, charProgress + 0.05], [0.2, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}
