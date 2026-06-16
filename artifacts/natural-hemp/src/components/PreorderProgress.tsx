import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users } from "lucide-react";

interface PreorderCount {
  total: number;
  goal: number;
}

export function PreorderProgress() {
  const [data, setData] = useState<PreorderCount | null>(null);

  useEffect(() => {
    fetch("/api/preorders/count")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData({ total: 0, goal: 100 }));
  }, []);

  if (!data) return null;

  const pct = Math.min(100, (data.total / data.goal) * 100);
  const remaining = Math.max(0, data.goal - data.total);

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <Users size={16} className="text-primary" />
        <span className="text-sm font-semibold text-primary">Pre-Order Progress</span>
      </div>
      <div className="flex items-end justify-between mb-2">
        <span className="text-3xl font-bold text-foreground" data-testid="preorder-count">{data.total}</span>
        <span className="text-sm text-foreground/50 mb-1">of {data.goal} to ship</span>
      </div>
      <div className="h-2.5 bg-primary/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-primary rounded-full"
        />
      </div>
      {remaining > 0 ? (
        <p className="text-xs text-foreground/60 mt-2">
          {remaining} more pre-orders needed before we place the order and ship.
        </p>
      ) : (
        <p className="text-xs text-primary font-semibold mt-2">Goal reached! Orders are being fulfilled.</p>
      )}
    </div>
  );
}
