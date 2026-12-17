import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  CircleHelp,
  FileSpreadsheet,
  WalletCards,
} from "lucide-react";

import { SchoolSidebar } from "@/components/school-sidebar";

const classBalances = [
  { form: "Form 1", students: "201", billed: "8,600,000", receipts: "6,700,000", outstanding: "1,900,000" },
  { form: "Form 2", students: "209", billed: "10,100,000", receipts: "8,200,000", outstanding: "1,900,000" },
  { form: "Form 3", students: "221", billed: "15,000,000", receipts: "11,900,000", outstanding: "3,100,000" },
  { form: "Form 4", students: "211", billed: "14,500,000", receipts: "10,800,000", outstanding: "3,700,000" },
];

const unmatchedTransactions = [
  { reference: "DEMO-TXN-0841", reason: "Admission reference not provided", amount: "36,500", date: "12 Dec" },
  { reference: "DEMO-TXN-0837", reason: "No matching fee account", amount: "25,000", date: "11 Dec" },
  { reference: "DEMO-TXN-0829", reason: "Reversal needs review", amount: "15,000", date: "10 Dec" },
];

const weeklyReceipts = [
  { week: "Wk 1", amount: "4.9m", share: "54" },
  { week: "Wk 2", amount: "5.2m", share: "57" },
  { week: "Wk 3", amount: "5.0m", share: "55" },
  { week: "Wk 4", amount: "6.3m", share: "69" },
  { week: "Wk 5", amount: "7.1m", share: "78" },
  { week: "Wk 6", amount: "9.1m", share: "100" },
];

const recentReceipts = [
  { reference: "DEMO-TXN-0852", account: "DEMO-0142", date: "13 Dec", amount: "28,000", status: "Allocated" },
  { reference: "DEMO-TXN-0849", account: "DEMO-0316", date: "13 Dec", amount: "15,500", status: "Allocated" },
  { reference: "DEMO-TXN-0841", account: "Not supplied", date: "12 Dec", amount: "36,500", status: "Unmatched" },
  { reference: "DEMO-TXN-0837", account: "DEMO-UNKNOWN", date: "11 Dec", amount: "25,000", status: "Unmatched" },
];

export const Route = createFileRoute("/finance")({
  head: () => ({
    meta: [
      { title: "Finance overview | ElimuOps" },
      {
        name: "description",
        content: "A clear overview of billed fees, allocated receipts, balances, and reconciliation exceptions.",
      },
      { property: "og:title", content: "Finance overview | ElimuOps" },
      {
        property: "og:description",
        content: "A clear overview of billed fees, allocated receipts, balances, and reconciliation exceptions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FinancePage,
});

function FinancePage() {
  return (
    <div className="school-app">
      <div className="school-frame">
        <SchoolSidebar activeSection="finance" />

        <main className="school-main">
          <header className="school-topbar">
            <div className="school-breadcrumb" aria-label="Breadcrumb">
              <Link className="finance-breadcrumb-link" to="/">Principal workspace</Link>
              <ChevronRight aria-hidden="true" size={13} />
              <span className="school-breadcrumb__current">Finance</span>
            </div>
            <div className="school-topbar__meta">
              <span className="school-date-label">Term II · 2026</span>
              <span className="school-demo-chip">
                <span aria-hidden="true" className="school-demo-chip__dot" />
                Demo environment
              </span>
            </div>
          </header>

          <div className="school-content">
            <div className="school-page-heading">
              <div>
                <p className="school-eyebrow">Operations · Finance</p>
                <h1 className="school-page-title">Fee overview</h1>
                <p className="school-page-subtitle">
                  Billed fees, allocated receipts, account balances, and funds needing review.
                </p>
              </div>
              <div className="school-date-stamp">Wednesday · 16 December 2026</div>
            </div>

            <div className="school-demo-notice" role="note">
              <span aria-hidden="true" className="school-demo-chip__dot" />
              <span>
                <strong>Illustrative demo data.</strong> These figures and references are examples;
                no school records or bank statements are connected.
              </span>
            </div>

            <section aria-labelledby="finance-summary-heading">
              <div className="school-section-label">
                <span id="finance-summary-heading">Term II position</span>
                <span className="school-section-label__detail">KES · illustrative figures</span>
              </div>
              <div className="school-metrics finance-metrics">
                <div className="school-metric">
                  <div className="school-metric__label">Fees billed</div>
                  <div className="school-metric__value">48.2m</div>
                  <div className="school-metric__detail">Charges posted this term</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Receipts allocated</div>
                  <div className="school-metric__value">37.6m</div>
                  <div className="school-metric__detail">Applied to student accounts</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Outstanding</div>
                  <div className="school-metric__value">10.6m</div>
                  <div className="school-metric__detail">Billed less allocated receipts</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Unmatched funds</div>
                  <div className="school-metric__value">76,500</div>
                  <div className="school-metric__detail">3 transactions · not allocated</div>
                </div>
              </div>
            </section>

            <section className="finance-dashboard-grid" aria-label="Fee collection and reconciliation">
              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Student accounts · Term II</p>
                      <h2 className="school-panel__heading">Receivables by class</h2>
                      <p className="school-panel__caption">
                        Collections are receipts allocated to accounts, not billed revenue.
                      </p>
                    </div>
                    <WalletCards aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.6} />
                  </div>

                  <div className="finance-table-wrap">
                    <table className="school-table finance-class-table">
                      <thead>
                        <tr>
                          <th scope="col">Class</th>
                          <th scope="col">Students</th>
                          <th scope="col">Billed</th>
                          <th scope="col">Receipts</th>
                          <th scope="col">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classBalances.map((row) => (
                          <tr key={row.form}>
                            <td>{row.form}</td>
                            <td className="is-muted">{row.students}</td>
                            <td>{row.billed}</td>
                            <td>{row.receipts}</td>
                            <td>{row.outstanding}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th scope="row">School total</th>
                          <td>842</td>
                          <td>48,200,000</td>
                          <td>37,600,000</td>
                          <td>10,600,000</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div className="finance-collection-note">
                    <span className="finance-collection-note__value">78%</span>
                    <span>of billed fees are represented by allocated receipts.</span>
                    <span aria-hidden="true" className="finance-collection-note__bar">
                      <span />
                    </span>
                  </div>

                  <div className="finance-trend-heading">
                    <span>Allocated receipts · KES</span>
                    <span>Past six weeks · demo</span>
                  </div>
                  <ol aria-label="Weekly allocated receipts, in millions of Kenyan shillings" className="finance-trend-list">
                    {weeklyReceipts.map((week) => (
                      <li key={week.week}>
                        <span className="finance-trend-list__value">{week.amount}</span>
                        <span aria-hidden="true" className="finance-trend-list__track">
                          <span style={{ height: `${week.share}%` }} />
                        </span>
                        <span className="finance-trend-list__week">{week.week}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>

              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Reconciliation · Needs review</p>
                      <h2 className="school-panel__heading">Unmatched transactions</h2>
                      <p className="school-panel__caption">
                        Unapplied funds are kept separate from student receipts.
                      </p>
                    </div>
                    <AlertCircle aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.7} />
                  </div>

                  <div className="finance-exception-total">
                    <span>Awaiting a finance officer’s review</span>
                    <strong>KES 76,500</strong>
                  </div>

                  <div className="finance-exception-list">
                    {unmatchedTransactions.map((transaction) => (
                      <div className="finance-exception-row" key={transaction.reference}>
                        <div className="finance-exception-row__copy">
                          <strong>{transaction.reason}</strong>
                          <span>{transaction.reference} · {transaction.date}</span>
                        </div>
                        <span className="finance-exception-row__amount">KES {transaction.amount}</span>
                      </div>
                    ))}
                  </div>

                  <p className="finance-honesty-note">
                    <CircleHelp aria-hidden="true" size={14} />
                    Review and allocation actions are not connected in this preview.
                  </p>
                </div>
              </article>
            </section>

            <section className="school-panel finance-receipts-panel" aria-labelledby="recent-receipts-heading">
              <div className="school-panel__inner">
                <div className="school-panel__header">
                  <div>
                    <p className="school-eyebrow">Payment records · Sample rows</p>
                    <h2 className="school-panel__heading" id="recent-receipts-heading">Recent receipts</h2>
                    <p className="school-panel__caption">
                      Incoming transactions shown separately from how much has been allocated.
                    </p>
                  </div>
                  <FileSpreadsheet aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.7} />
                </div>

                <div className="finance-table-wrap">
                  <table className="school-table finance-receipts-table">
                    <thead>
                      <tr>
                        <th scope="col">Transaction reference</th>
                        <th scope="col">Account reference</th>
                        <th scope="col">Date</th>
                        <th scope="col">Incoming amount</th>
                        <th scope="col">Processing state</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentReceipts.map((receipt) => (
                        <tr key={receipt.reference}>
                          <td>{receipt.reference}</td>
                          <td className="is-muted">{receipt.account}</td>
                          <td className="is-muted">{receipt.date}</td>
                          <td>KES {receipt.amount}</td>
                          <td>
                            <span className={`finance-status ${receipt.status === "Allocated" ? "is-allocated" : "is-unmatched"}`}>
                              {receipt.status === "Allocated" ? <ArrowUpRight aria-hidden="true" size={12} /> : <ArrowDownRight aria-hidden="true" size={12} />}
                              {receipt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <div className="school-bottom-note">
              <span className="school-bottom-note__label">Preview only</span>
              <span>All figures, classes, references, and account identifiers are illustrative and are not school records.</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}