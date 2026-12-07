export type FunnelStage = {
  label: string;
  value: number;
  shortValue: string;
};

export const funnelStages: FunnelStage[] = [
  { label: "Initiated", value: 65200, shortValue: "65.2k" },
  { label: "Authorized", value: 54800, shortValue: "54.8k" },
  { label: "Successful", value: 48600, shortValue: "48.6k" },
  { label: "Payouts to\nmerchants", value: 38300, shortValue: "38.3k" },
  { label: "Completed", value: 32900, shortValue: "32.9k" },
];

export const volumeSources = [
  { label: "Online payments", value: 26800, color: "#16a32a" },
  { label: "Subscriptions", value: 10400, color: "#1457e6" },
  { label: "In-store sales", value: 4340, color: "#e6187a" },
];

export const retentionData = [
  { month: "Jan", rate: 18 },
  { month: "Feb", rate: 26 },
  { month: "Mar", rate: 23 },
  { month: "Apr", rate: 35 },
  { month: "May", rate: 42 },
  { month: "Jun", rate: 36 },
];

export const transactionDots = [4, 5, 5, 7, 6, 8, 7, 8, 6, 8, 7, 9, 8, 10, 8, 9, 7, 9, 8, 10, 9, 11, 9, 10, 8, 9, 11, 10, 12, 10, 11, 9, 12, 11, 13, 11, 14, 12, 13, 11, 15, 13, 14, 12, 16, 14, 15, 13, 17, 15, 16, 14, 18, 16, 17, 15, 19, 17, 18, 16, 20, 18, 19, 17];

export const customerDots = [3, 5, 4, 6, 5, 7, 6, 8, 5, 7, 6, 9, 7, 8, 6, 10, 8, 9, 7, 11, 9, 10, 8, 12, 9, 11, 10, 13, 11, 12, 9, 14, 12, 13, 10, 15, 13, 14, 11, 16, 14, 15, 12, 17, 15, 16, 13, 18, 16, 17, 14, 19, 17, 18, 15, 20, 18, 19, 16, 21, 19, 20, 17, 22];

export const insightSlides = [
  {
    value: "75%",
    title: "Authorization rate increased by 4% compared to last week.",
    description:
      "This improvement reduced failed transactions by 950 and is projected to recover $12,400.",
  },
  {
    value: "$12.4k",
    title: "More revenue recovered from successful payments.",
    description:
      "A smoother authorization journey helped bring more payments across the finish line.",
  },
  {
    value: "−18%",
    title: "Payment failures are trending down this month.",
    description:
      "Keep monitoring issuer response times to maintain this momentum across your customers.",
  },
];
