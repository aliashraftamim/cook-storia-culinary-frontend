"use client";

/**
 * Post-activity analytics are not wired to real data yet, so this panel
 * says so honestly instead of charting invented numbers.
 */
const ActivatesChart = () => {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center px-6 py-10 text-center">
      <h4 className="text-lg font-semibold">Post Activities Overview</h4>
      <p className="mt-2 max-w-sm text-sm text-default-500">
        Activity analytics aren&apos;t available yet. This panel will show
        real appreciate / dislike / comment trends once that data is tracked.
      </p>
    </div>
  );
};

export default ActivatesChart;
