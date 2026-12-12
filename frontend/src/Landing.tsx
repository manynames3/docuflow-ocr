import {
  ArrowDownToLine, ArrowRight, Check, CircleAlert, CircleCheck, FileSpreadsheet,
  FileText, LockKeyhole, Mountain, Play, Plus, RotateCcw, ScanLine, SquarePen,
} from "lucide-react";
import { useRef, useState } from "react";
import { beginAuth } from "./auth";

export function Brand() {
  return <a className="brand" href="/" aria-label="DocuFlow home">
    <img src="/favicon.svg" width="34" height="34" alt="" />DocuFlow
  </a>;
}

const example = [
  ["vendor_name", "Vendor", "Northstar Supply"],
  ["invoice_number", "Invoice number", "NS-20418"],
  ["document_date", "Invoice date", "May 12, 2026"],
  ["due_date", "Due date", "May 27, 2026"],
  ["total_amount", "Total due", "$2,480.00"],
];
const initialValues = example.map(([, , value]) => value);

function SampleReview() {
  const [values, setValues] = useState(initialValues);
  const [approved, setApproved] = useState(false);
  const [source, setSource] = useState(false);
  const [selected, setSelected] = useState("due_date");
  const heading = useRef<HTMLHeadingElement>(null);

  function reset() {
    setValues(initialValues);
    setApproved(false);
    setSource(false);
    setSelected("due_date");
    heading.current?.focus({ preventScroll: true });
  }

  function download() {
    const row = [...values, "USD", "APPROVED", "2026-05-12T15:00:00Z"];
    const csv = [
      [...example.map(([name]) => name), "currency", "status", "created_at"].join(","),
      row.map((value) => {
        const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
        return '"' + safe.replace(/"/g, '""') + '"';
      }).join(","),
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "docuflow-example.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <section id="example" className="scene" aria-label="Interactive example">
    <div className="example-window">
      <div className="sample-toolbar">
        <h2 tabIndex={-1} ref={heading}><FileText size={19} />Example invoice</h2>
        <span className={approved ? "sample-status done" : "sample-status"} role="status">
          {approved ? <><CircleCheck size={15} />Approved</> : <><CircleAlert size={15} />Review due date</>}
        </span>
        <button className="restart" onClick={reset} aria-label="Reset example" title="Reset example"><RotateCcw size={17} /></button>
      </div>
      <div className="sample-tabs" role="group" aria-label="Example view">
        <button aria-pressed={!source} onClick={() => setSource(false)}>Review fields</button>
        <button aria-pressed={source} onClick={() => setSource(true)}>Original invoice</button>
      </div>
      <div className={source ? "example-body show-source" : "example-body"}>
        <div className="paper-bed">
          <article className="invoice-paper">
            <div className="paper-title"><strong><Mountain size={26} strokeWidth={2.3} />Northstar Supply</strong><span>INVOICE</span></div>
            <dl>
              {example.slice(1, 4).map(([key, label, value]) => <div key={key} className={!approved && selected === key ? "source-active" : ""}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
            <table><thead><tr><th>Description</th><th>Amount</th></tr></thead>
              <tbody>
                <tr><td>Office furniture</td><td>$1,920.00</td></tr>
                <tr><td>Delivery and setup</td><td>$560.00</td></tr>
              </tbody>
              <tfoot><tr><th>Total due</th><td>$2,480.00</td></tr></tfoot>
            </table>
          </article>
        </div>
        <form className="sample-fields" onSubmit={(event) => {
          event.preventDefault();
          if (approved) download();
          else setApproved(true);
        }}>
          <h3>Extracted fields</h3>
          {example.map(([name, label], index) => {
            const warning = name === "due_date" && !approved;
            return <label key={name} className={warning ? "check-date" : ""}>
              <span>{label}</span>
              <input required pattern=".*\S.*" maxLength={80} readOnly={approved} value={values[index]}
                onFocus={() => setSelected(name)}
                onChange={(event) => setValues(values.map((v, i) => i === index ? event.target.value : v))} />
              {warning ? <CircleAlert size={17} /> : <Check size={17} />}
            </label>;
          })}
          <button className="button button-primary" type="submit">
            {approved ? <><ArrowDownToLine size={17} />Download example CSV</> : <><Check size={17} />Approve example</>}
          </button>
        </form>
      </div>
    </div>
  </section>;
}

const questions = [
  ["What does it cost?", "You can use DocuFlow at no charge within the current limits. No card is required. There’s no paid plan or option to buy more uploads."],
  ["How many invoices can I process?", "Each account can start five uploads per day. The limit resets at midnight UTC. Deleting an invoice doesn’t restore a slot. Each PDF, PNG or JPEG can be up to 10 MB and five pages. Use one invoice per file."],
  ["What goes into the spreadsheet?", "Each approved invoice gets one row with vendor, invoice number, invoice date, due date, total, currency, approval status and upload time. The CSV includes saved corrections. Line items are excluded. DocuFlow doesn’t sync directly with accounting software."],
  ["What if a value is wrong?", "Compare the fields with the original, edit any mistakes and save your corrections. Approval and rejection are final, so check the details first. Approving an invoice includes it in your CSV and never sends a payment."],
  ["Can I share a workspace?", "Each account has its own private invoice history. You can share an exported spreadsheet with your client or accountant. Shared sign-ins and team workspaces aren’t supported."],
];

export function Landing({ configured, authError }: { configured: boolean; authError: string }) {
  const [error, setError] = useState(authError);
  function start(flow: Parameters<typeof beginAuth>[0]) {
    void beginAuth(flow).catch(() => {
      setError("We couldn’t open account access. Check your browser settings and try again.");
      window.scrollTo(0, 0);
    });
  }
  const signup = () => start("signup");
  return <main className="landing">
    <header className="site-nav">
      <Brand />
      <nav aria-label="Main"><a href="#workflow">How it works</a><a href="#privacy">Privacy</a><a href="#faq">FAQ</a></nav>
      <div className="nav-actions">
        <button className="plain" onClick={() => start("login")} disabled={!configured}>Sign in</button>
        <button className="button button-primary" onClick={signup} disabled={!configured}>Create account</button>
      </div>
    </header>
    {!configured && <p className="config-note" role="status">Account access is unavailable here. You can still try the example below.</p>}
    {error && <p className="config-note error-note" role="alert">{error}</p>}
    <section className="intro">
      <h1>Stop retyping <em>invoices.</em></h1>
      <p>Turn invoices into spreadsheet-ready data. Check the details against the original, then export approved invoices to CSV.</p>
      <div className="hero-actions">
        <button className="button button-primary button-large" onClick={signup} disabled={!configured}>Get started free <ArrowRight size={18} /></button>
        <a className="button button-quiet button-large" href="#example" onClick={() => document.querySelector<HTMLElement>("#example h2")?.focus({preventScroll:true})}>
          <Play size={16} />Try an example
        </a>
      </div>
      <small>5 uploads a day per account · No credit card required</small>
    </section>
    <SampleReview />
    <p className="caption">This example stays in your browser and uses none of your uploads.</p>
    <section className="workflow" id="workflow">
      <h2>From invoice to spreadsheet</h2>
      <div className="steps">
        <div><ScanLine /><h3>Upload an invoice</h3><p>Choose a PDF, PNG or JPEG up to 10 MB and five pages. DocuFlow reads the invoice for you.</p></div>
        <div><SquarePen /><h3>Check the details</h3><p>Compare dates, amounts and vendor details with the original. Correct anything that looks off before you approve.</p></div>
        <div><FileSpreadsheet /><h3>Export approved invoices</h3><p>Download one CSV with a row for each approved invoice. Open it in your spreadsheet or share it with your accountant.</p></div>
      </div>
    </section>
    <section className="details" id="privacy">
      <div><LockKeyhole /><h2>Your invoices stay private</h2>
        <p>Only your account can open your invoices in DocuFlow. Original files use private storage and preview links expire after five minutes.</p>
        <p>We use Amazon Web Services in the United States to store and read invoices. Files and review data are scheduled to expire after 30 days. You can delete finished invoices sooner.</p>
      </div>
      <div id="faq"><h2>Common questions</h2>
        {questions.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={18} /></summary><p>{answer}</p></details>)}
      </div>
    </section>
    <section className="closing"><h2>Ready for your first invoice?</h2>
      <button className="button button-primary button-large" onClick={signup} disabled={!configured}>Create a free account <ArrowRight size={17} /></button>
    </section>
    <footer className="site-footer"><Brand /><span>©2026 SUPREME AI VENTURES LLC</span>
      <a href="#privacy">Privacy</a><a href="#faq">FAQ</a><button className="plain" onClick={() => start("forgotPassword")} disabled={!configured}>Forgot password?</button>
    </footer>
  </main>;
}
