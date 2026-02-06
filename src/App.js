// import { useState, useEffect } from "react";

// const JSPDF_CDN = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";

// function loadJsPDF() {
//   return new Promise((resolve, reject) => {
//     if (window.jspdf) return resolve(window.jspdf.jsPDF);
//     const script = document.createElement("script");
//     script.src = JSPDF_CDN;
//     script.onload = () => resolve(window.jspdf.jsPDF);
//     script.onerror = reject;
//     document.head.appendChild(script);
//   });
// }

// function loadLogoImage(src) {
//   return new Promise((resolve) => {
//     const img = new Image();
//     img.onload = () => resolve(img);
//     img.onerror = () => resolve(null);
//     img.src = src;
//   });
// }

// function generatePDF(data, logoBase64) {
//   Promise.all([loadJsPDF(), loadLogoImage(logoBase64)]).then(([jsPDF, logoImg]) => {
//     const pdf = new jsPDF();
//     const W = pdf.internal.pageSize.getWidth();

//     const drawPage = (copyLabel) => {
//       const m = 22;
//       const rM = W - m;

//       // ── STUDENT COPY / OFFICE COPY badge (top-right) ──
//       const badgeW = 42, badgeH = 9;
//       const bx = W - m - badgeW, by = 10;
//       pdf.setFillColor(75, 26, 122);
//       pdf.roundedRect(bx, by, badgeW, badgeH, 1.5, 1.5, "F");
//       pdf.setTextColor(255, 255, 255);
//       pdf.setFont("helvetica", "bold");
//       pdf.setFontSize(8);
//       pdf.text(copyLabel, bx + badgeW / 2, by + 6, { align: "center" });
//       pdf.setTextColor(0, 0, 0);

//       // ── Logo image (centred at top) ──
//       if (logoImg) {
//         const logoW = 150, logoH = 33;
//         const logoX = W / 2 - logoW / 2;
//         const logoY = 22;
//         pdf.addImage(logoImg, "PNG", logoX, logoY, logoW, logoH);
//       }

//       // ── Thin rule below logo ──
//       const ruleY = logoImg ? 59 : 30;
//       pdf.setDrawColor(180, 180, 180);
//       pdf.setLineWidth(0.4);
//       pdf.line(m, ruleY, rM, ruleY);

//       // ── "Payment Receipt" small black box ──
//       const pillW = 48, pillH = 11;
//       const pillY = ruleY + 5;
//       const pillX = W / 2 - pillW / 2;
//       pdf.setFillColor(0, 0, 0);
//       pdf.roundedRect(pillX, pillY, pillW, pillH, 1.5, 1.5, "F");
//       pdf.setTextColor(255, 255, 255);
//       pdf.setFont("helvetica", "bold");
//       pdf.setFontSize(12);
//       pdf.text("Payment Receipt", W / 2, pillY + 7.5, { align: "center" });
//       pdf.setTextColor(0, 0, 0);

//       // ── Field rows (more compact, no lines) ──
//       const fields = [
//         { label: "Date :",         value: data.date ? new Date(data.date + "T00:00:00").toLocaleDateString("en-GB") : "" },
//         { label: "Name :",         value: data.studentName },
//         { label: "Mobile No. :",   value: data.mobile },
//       ];

//       let fy = pillY + pillH + 10;
//       fields.forEach((f) => {
//         pdf.setFont("helvetica", "bold");
//         pdf.setFontSize(10);
//         pdf.text(f.label, m, fy);

//         if (f.value) {
//           pdf.setFont("helvetica", "normal");
//           pdf.setFontSize(10);
//           const labelWidth = pdf.getTextWidth(f.label);
//           pdf.text(f.value, m + labelWidth + 3, fy);
//         }

//         fy += 7;
//       });

//       // ── Narrower table with larger value fonts ──
//       const tableRows = [
//         { label: "CLASS",          value: data.classVal },
//         { label: "COURSE",         value: data.course },
//         { label: "PAYMENT TYPE",   value: data.paymentType },
//         { label: "AMOUNT",         value: data.amount ? "Rs. " + Number(data.amount).toLocaleString() : "" },
//         { label: "TRANSACTION ID", value: data.transactionId },
//       ];
      
//       // Calculate label column width
//       const maxLabelWidth = Math.max(...tableRows.map(row => pdf.getTextWidth(row.label)));
//       const col1 = maxLabelWidth + 6;  // Reduced padding
      
//       // Make table narrower - use 70% of available width
//       const tableWidth = (rM - m) * 0.7;
//       const col2 = tableWidth - col1;
//       const tableStartX = m + (rM - m - tableWidth) / 2;  // Center the table
      
//       const rowH = 9;
//       let ty = fy + 3;

//       tableRows.forEach((row) => {
//         pdf.setFillColor(230, 230, 230);
//         pdf.rect(tableStartX, ty, col1, rowH, "F");
//         pdf.setFillColor(255, 255, 255);
//         pdf.rect(tableStartX + col1, ty, col2, rowH, "F");

//         pdf.setDrawColor(190, 190, 190);
//         pdf.setLineWidth(0.4);
//         pdf.rect(tableStartX, ty, col1, rowH);
//         pdf.rect(tableStartX + col1, ty, col2, rowH);

//         pdf.setTextColor(0, 0, 0);
//         pdf.setFont("helvetica", "bold");
//         pdf.setFontSize(7.5);
//         pdf.text(row.label, tableStartX + col1 / 2, ty + rowH / 2 + 2, { align: "center" });

//         if (row.value) {
//           pdf.setTextColor(0, 0, 0);
//           pdf.setFont("helvetica", "normal");
//           pdf.setFontSize(10);  // Increased from 8 to 10
//           pdf.text(row.value, tableStartX + col1 + 4, ty + rowH / 2 + 2);
//         }
//         pdf.setTextColor(0, 0, 0);
//         ty += rowH;
//       });

//       // ── TOTAL box with larger font ──
//       const totalLW = 28, totalVW = 42;
//       const totalX = tableStartX + tableWidth - totalLW - totalVW;
//       const totalY = ty + 4;
//       pdf.setFillColor(255, 255, 255);
//       pdf.rect(totalX, totalY, totalLW + totalVW, rowH, "F");
//       pdf.setDrawColor(0, 0, 0);
//       pdf.setLineWidth(0.7);
//       pdf.rect(totalX, totalY, totalLW, rowH);
//       pdf.rect(totalX + totalLW, totalY, totalVW, rowH);

//       pdf.setFont("helvetica", "bold");
//       pdf.setFontSize(11);  // Increased from 9
//       pdf.text("TOTAL", totalX + totalLW / 2, totalY + rowH / 2 + 2, { align: "center" });
//       pdf.setFontSize(13);  // Increased from 8
//       pdf.text(
//         data.amount ? "Rs. " + Number(data.amount).toLocaleString() : "",
//         totalX + totalLW + totalVW / 2,
//         totalY + rowH / 2 + 2,
//         { align: "center" }
//       );

//       // ── Note ──
//       const noteY = totalY + rowH + 9;
//       pdf.setFont("helvetica", "bold");
//       pdf.setFontSize(9);
//       pdf.text("Note :  Fees Once Paid will not be Refundable Under any Circumstances", W / 2, noteY, { align: "center" });

//       // ── Signature lines ──
//       const sigY = noteY + 28;
//       const sigW = 58;
//       pdf.setDrawColor(0, 0, 0);
//       pdf.setLineWidth(0.5);
//       pdf.line(m, sigY, m + sigW, sigY);
//       pdf.line(rM - sigW, sigY, rM, sigY);
//       pdf.setFont("helvetica", "normal");
//       pdf.setFontSize(7.5);
//       pdf.text("Parent/Guardian Signature", m + sigW / 2, sigY + 5, { align: "center" });
//       pdf.text("Authorised Signature", rM - sigW / 2, sigY + 5, { align: "center" });

//       // ── Footer ──
//       const footY = sigY + 22;
//       pdf.setFont("helvetica", "normal");
//       pdf.setFontSize(7);
//       pdf.setTextColor(80, 80, 80);
//       pdf.text("Gagangiri Square, Opposite Kumar Pratham Society,", W / 2, footY, { align: "center" });
//       pdf.text("Near Monginis, Shiv Road, Moshi", W / 2, footY + 4, { align: "center" });
//       pdf.setFont("helvetica", "bold");
//       pdf.setFontSize(7);
//       pdf.text("9158486123 , 8668586477", W / 2, footY + 9, { align: "center" });
//       pdf.setTextColor(0, 0, 0);
//     };

//     drawPage("STUDENT COPY");
//     pdf.addPage();
//     drawPage("OFFICE COPY");

//     pdf.save("Bansal_Classes_Payment_Receipt.pdf");
//   });
// }

// // ── Reusable Input ──
// const Input = ({ label, id, type = "text", value, onChange, placeholder, required, pattern }) => (
//   <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
//     <label style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
//       {label} {required && <span style={{ color: "#e74c3c" }}>*</span>}
//     </label>
//     <input
//       id={id}
//       type={type}
//       value={value}
//       onChange={onChange}
//       placeholder={placeholder}
//       pattern={pattern}
//       required={required}
//       style={{
//         padding: "10px 14px",
//         border: "1.5px solid #ddd",
//         borderRadius: 8,
//         fontSize: 14,
//         fontFamily: "inherit",
//         outline: "none",
//         transition: "border 0.2s",
//       }}
//       onFocus={(e) => (e.target.style.borderColor = "#4B1A7A")}
//       onBlur={(e) => (e.target.style.borderColor = "#ddd")}
//     />
//   </div>
// );

// // ── Reusable Select ──
// const Select = ({ label, id, value, onChange, options, required }) => (
//   <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
//     <label style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
//       {label} {required && <span style={{ color: "#e74c3c" }}>*</span>}
//     </label>
//     <select
//       id={id}
//       value={value}
//       onChange={onChange}
//       required={required}
//       style={{
//         padding: "10px 14px",
//         border: "1.5px solid #ddd",
//         borderRadius: 8,
//         fontSize: 14,
//         fontFamily: "inherit",
//         outline: "none",
//         background: "#fff",
//         appearance: "auto",
//         transition: "border 0.2s",
//       }}
//       onFocus={(e) => (e.target.style.borderColor = "#4B1A7A")}
//       onBlur={(e) => (e.target.style.borderColor = "#ddd")}
//     >
//       <option value="">Select {label.replace(" *", "").toLowerCase()}</option>
//       {options.map((o) => (
//         <option key={o} value={o}>{o}</option>
//       ))}
//     </select>
//   </div>
// );

// // ── Main App ──
// export default function App() {
//   const today = new Date().toISOString().split("T")[0];
//   const [form, setForm] = useState({
//     date: today,
//     studentName: "",
//     mobile: "",
//     classVal: "",
//     course: "",
//     paymentType: "",
//     amount: "",
//     transactionId: "",
//   });
//   const [error, setError] = useState("");
//   const [logoBase64, setLogoBase64] = useState(null);

//   useEffect(() => {
//     // Load logo.png from same directory and convert to base64
//     const img = new Image();
//     img.onload = () => {
//       const canvas = document.createElement('canvas');
//       canvas.width = img.width;
//       canvas.height = img.height;
//       const ctx = canvas.getContext('2d');
//       ctx.drawImage(img, 0, 0);
//       setLogoBase64(canvas.toDataURL('image/png'));
//     };
//     img.src = "./logo.png";
//   }, []);

//   const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

//   const validate = () => {
//     if (!form.date || !form.studentName || !form.mobile || !form.classVal || !form.course || !form.paymentType || !form.amount) {
//       setError("Please fill all required fields.");
//       return false;
//     }
//     if (!/^[0-9]{10}$/.test(form.mobile)) {
//       setError("Mobile number must be 10 digits.");
//       return false;
//     }
//     setError("");
//     return true;
//   };

//   const handleGenerate = () => {
//     if (!validate()) return;
//     generatePDF(form, logoBase64);
//   };

//   const handleClear = () => {
//     setForm({ date: today, studentName: "", mobile: "", classVal: "", course: "", paymentType: "", amount: "", transactionId: "" });
//     setError("");
//   };

//   return (
//     <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #4B1A7A 0%, #2d1048 100%)", padding: 24, display: "flex", justifyContent: "center", alignItems: "flex-start", fontFamily: "'Segoe UI', sans-serif" }}>
//       <div style={{ width: "100%", maxWidth: 640, background: "#fff", borderRadius: 18, boxShadow: "0 24px 64px rgba(0,0,0,0.35)", overflow: "hidden" }}>

//         {/* Header with logo */}
//         <div style={{ background: "#fff", padding: "18px 28px 14px", textAlign: "center", borderBottom: "3px solid #4B1A7A" }}>
//           <img src="./logo.png" alt="Bansal Classes Logo" style={{ maxWidth: 340, width: "100%", height: "auto" }} />
//           <div style={{ marginTop: 8, fontSize: 15, fontWeight: 700, color: "#fff", background: "linear-gradient(135deg, #4B1A7A, #7C3AED)", display: "inline-block", padding: "4px 22px", borderRadius: 20 }}>Payment Receipt Form</div>
//         </div>

//         {/* Form body */}
//         <div style={{ padding: "28px 30px 24px" }}>
//           <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
//             <Input label="Date" id="date" type="date" value={form.date} onChange={change("date")} required />
//             <div style={{ gridColumn: "1 / -1" }}>
//               <Input label="Student Name" id="studentName" value={form.studentName} onChange={change("studentName")} placeholder="Full name" required />
//             </div>
//             <div style={{ gridColumn: "1 / -1" }}>
//               <Input label="Mobile Number" id="mobile" type="tel" value={form.mobile} onChange={change("mobile")} placeholder="10-digit number" required pattern="[0-9]{10}" />
//             </div>
//             <Select label="Class" id="classVal" value={form.classVal} onChange={change("classVal")} required options={["Class 7","Class 8","Class 9","Class 10","Class 11","Class 12"]} />
//             <Select label="Course" id="course" value={form.course} onChange={change("course")} required options={["CBSE","ICSE","SSC","Two Year IIT-JEE","Two Year NEET","Two Year MHT-CET","One Year IIT-JEE","One Year NEET","One Year MHT-CET","NEET Repeater","JEE Repeater","MHT-CET Crash Course"]} />
//             <Select label="Payment Type" id="paymentType" value={form.paymentType} onChange={change("paymentType")} required options={["UPI","Cheque","Account Transfer","Cash"]} />
//             <Input label="Amount (Rs.)" id="amount" type="number" value={form.amount} onChange={change("amount")} placeholder="0.00" required />
//             <div style={{ gridColumn: "1 / -1" }}>
//               <Input label="Transaction ID" id="transactionId" value={form.transactionId} onChange={change("transactionId")} placeholder="Optional for Cash / Cheque" />
//             </div>
//           </div>

//           {/* Note */}
//           <div style={{ marginTop: 20, background: "#fffbe6", border: "1px solid #f0d040", borderLeft: "4px solid #e6ac00", borderRadius: 6, padding: "10px 14px" }}>
//             <span style={{ fontWeight: 700, fontSize: 13 }}>Note: </span>
//             <span style={{ fontSize: 13, color: "#555" }}>Fees Once Paid will not be Refundable Under any Circumstances</span>
//           </div>

//           {/* Error message */}
//           {error && (
//             <div style={{ marginTop: 12, color: "#c0392b", fontSize: 13, fontWeight: 600, background: "#fdecea", padding: "8px 12px", borderRadius: 6 }}>
//               ⚠️ {error}
//             </div>
//           )}

//           {/* Buttons */}
//           <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
//             <button
//               onClick={handleClear}
//               style={{ flex: 1, padding: "13px 0", border: "2px solid #4B1A7A", background: "#fff", color: "#4B1A7A", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "background 0.2s" }}
//               onMouseEnter={(e) => (e.target.style.background = "#f3eafc")}
//               onMouseLeave={(e) => (e.target.style.background = "#fff")}
//             >
//               Clear Form
//             </button>
//             <button
//               onClick={handleGenerate}
//               style={{ flex: 2, padding: "13px 0", border: "none", background: "linear-gradient(135deg, #4B1A7A, #7C3AED)", color: "#fff", borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(75,26,122,0.4)", transition: "transform 0.15s, box-shadow 0.15s" }}
//               onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 6px 20px rgba(75,26,122,0.5)"; }}
//               onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 14px rgba(75,26,122,0.4)"; }}
//             >
//               📄 Generate & Download PDF
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useState, useEffect } from "react";

const JSPDF_CDN = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";

function loadJsPDF() {
  return new Promise((resolve, reject) => {
    if (window.jspdf) return resolve(window.jspdf.jsPDF);
    const script = document.createElement("script");
    script.src = JSPDF_CDN;
    script.onload = () => resolve(window.jspdf.jsPDF);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function loadLogoImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function generatePDF(data, logoBase64) {
  Promise.all([loadJsPDF(), loadLogoImage(logoBase64)]).then(([jsPDF, logoImg]) => {
    const pdf = new jsPDF();
    const W = pdf.internal.pageSize.getWidth();

    const drawPage = (copyLabel) => {
      const m = 22;
      const rM = W - m;

      // ── STUDENT COPY / OFFICE COPY badge (top-right) ──
      const badgeW = 42, badgeH = 9;
      const bx = W - m - badgeW, by = 10;
      pdf.setFillColor(75, 26, 122);
      pdf.roundedRect(bx, by, badgeW, badgeH, 1.5, 1.5, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.text(copyLabel, bx + badgeW / 2, by + 6, { align: "center" });
      pdf.setTextColor(0, 0, 0);

      // ── Logo image (centred at top) ──
      if (logoImg) {
        const logoW = 150, logoH = 33;
        const logoX = W / 2 - logoW / 2;
        const logoY = 22;
        pdf.addImage(logoImg, "PNG", logoX, logoY, logoW, logoH);
      }

      // ── Thin rule below logo ──
      const ruleY = logoImg ? 59 : 30;
      pdf.setDrawColor(180, 180, 180);
      pdf.setLineWidth(0.4);
      pdf.line(m, ruleY, rM, ruleY);

      // ── "Payment Receipt" small black box ──
      const pillW = 48, pillH = 11;
      const pillY = ruleY + 5;
      const pillX = W / 2 - pillW / 2;
      pdf.setFillColor(0, 0, 0);
      pdf.roundedRect(pillX, pillY, pillW, pillH, 1.5, 1.5, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(13);
      pdf.text("Payment Receipt", W / 2, pillY + 7.5, { align: "center" });
      pdf.setTextColor(0, 0, 0);

      // ── Field rows (more compact, no lines) ──
      const fields = [
        { label: "Date :",         value: data.date ? new Date(data.date + "T00:00:00").toLocaleDateString("en-GB") : "" },
        { label: "Name :",         value: data.studentName },
        { label: "Mobile No. :",   value: data.mobile },
      ];

      let fy = pillY + pillH + 10;
      fields.forEach((f) => {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(f.label, m, fy);

        if (f.value) {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(10);
          const labelWidth = pdf.getTextWidth(f.label);
          pdf.text(f.value, m + labelWidth + 3, fy);
        }

        fy += 7;
      });

      // ── Narrower table with larger value fonts ──
      const tableRows = [
        { label: "CLASS",          value: data.classVal },
        { label: "COURSE",         value: data.course },
        { label: "PAYMENT TYPE",   value: data.paymentType },
        { label: "AMOUNT",         value: data.amount ? "Rs. " + Number(data.amount).toLocaleString() : "" },
        { label: "TRANSACTION ID", value: data.transactionId },
      ];
      
      // Calculate label column width
      const maxLabelWidth = Math.max(...tableRows.map(row => pdf.getTextWidth(row.label)));
      const col1 = maxLabelWidth + 6;  // Reduced padding
      
      // Make table narrower - use 70% of available width
      const tableWidth = (rM - m) * 0.7;
      const col2 = tableWidth - col1;
      const tableStartX = m + (rM - m - tableWidth) / 2;  // Center the table
      
      const rowH = 9;
      let ty = fy + 3;

      tableRows.forEach((row) => {
        pdf.setFillColor(230, 230, 230);
        pdf.rect(tableStartX, ty, col1, rowH, "F");
        pdf.setFillColor(255, 255, 255);
        pdf.rect(tableStartX + col1, ty, col2, rowH, "F");

        pdf.setDrawColor(190, 190, 190);
        pdf.setLineWidth(0.4);
        pdf.rect(tableStartX, ty, col1, rowH);
        pdf.rect(tableStartX + col1, ty, col2, rowH);

        pdf.setTextColor(0, 0, 0);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.text(row.label, tableStartX + col1 / 2, ty + rowH / 2 + 2, { align: "center" });

        if (row.value) {
          pdf.setTextColor(0, 0, 0);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(12);  // Increased from 8 to 10
          pdf.text(row.value, tableStartX + col1 + 4, ty + rowH / 2 + 2);
        }
        pdf.setTextColor(0, 0, 0);
        ty += rowH;
      });

      // ── TOTAL box with larger font ──
      const totalLW = 28, totalVW = 42;
      const totalX = tableStartX + tableWidth - totalLW - totalVW;
      const totalY = ty + 4;
      pdf.setFillColor(255, 255, 255);
      pdf.rect(totalX, totalY, totalLW + totalVW, rowH, "F");
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.7);
      pdf.rect(totalX, totalY, totalLW, rowH);
      pdf.rect(totalX + totalLW, totalY, totalVW, rowH);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);  // Increased from 9
      pdf.text("TOTAL", totalX + totalLW / 2, totalY + rowH / 2 + 2, { align: "center" });
      pdf.setFontSize(13);  // Increased from 8
      pdf.text(
        data.amount ? "Rs. " + Number(data.amount).toLocaleString() : "",
        totalX + totalLW + totalVW / 2,
        totalY + rowH / 2 + 2,
        { align: "center" }
      );

      // ── Note ──
      const noteY = totalY + rowH + 9;
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("Note :  Fees Once Paid will not be Refundable Under any Circumstances", W / 2, noteY, { align: "center" });

      // ── Signature lines ──
      const sigY = noteY + 28;
      const sigW = 58;
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.5);
      pdf.line(m, sigY, m + sigW, sigY);
      pdf.line(rM - sigW, sigY, rM, sigY);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.text("Parent/Guardian Signature", m + sigW / 2, sigY + 5, { align: "center" });
      pdf.text("Authorised Signature", rM - sigW / 2, sigY + 5, { align: "center" });

      // ── Footer ──
      const footY = sigY + 22;
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(80, 80, 80);
      pdf.text("Gagangiri Square, Opposite Kumar Pratham Society,", W / 2, footY, { align: "center" });
      pdf.text("Near Monginis, Shiv Road, Moshi", W / 2, footY + 4, { align: "center" });
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.text("9158486123 , 8668586477", W / 2, footY + 9, { align: "center" });
      pdf.setTextColor(0, 0, 0);
    };

    drawPage("STUDENT COPY");
    pdf.addPage();
    drawPage("OFFICE COPY");

    pdf.save("Bansal_Classes_Payment_Receipt.pdf");
  });
}

// ── Reusable Input ──
const Input = ({ label, id, type = "text", value, onChange, placeholder, required, pattern }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
      {label} {required && <span style={{ color: "#e74c3c" }}>*</span>}
    </label>
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      pattern={pattern}
      required={required}
      style={{
        padding: "10px 14px",
        border: "1.5px solid #ddd",
        borderRadius: 8,
        fontSize: 14,
        fontFamily: "inherit",
        outline: "none",
        transition: "border 0.2s",
      }}
      onFocus={(e) => (e.target.style.borderColor = "#4B1A7A")}
      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
    />
  </div>
);

// ── Reusable Select ──
const Select = ({ label, id, value, onChange, options, required }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 13, fontWeight: 600, color: "#333" }}>
      {label} {required && <span style={{ color: "#e74c3c" }}>*</span>}
    </label>
    <select
      id={id}
      value={value}
      onChange={onChange}
      required={required}
      style={{
        padding: "10px 14px",
        border: "1.5px solid #ddd",
        borderRadius: 8,
        fontSize: 14,
        fontFamily: "inherit",
        outline: "none",
        background: "#fff",
        appearance: "auto",
        transition: "border 0.2s",
      }}
      onFocus={(e) => (e.target.style.borderColor = "#4B1A7A")}
      onBlur={(e) => (e.target.style.borderColor = "#ddd")}
    >
      <option value="">Select {label.replace(" *", "").toLowerCase()}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  </div>
);

// ── Main App ──
export default function App() {
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    date: today,
    studentName: "",
    mobile: "",
    classVal: "",
    course: "",
    paymentType: "",
    amount: "",
    transactionId: "",
  });
  const [error, setError] = useState("");
  const [logoBase64, setLogoBase64] = useState(null);

  useEffect(() => {
    // Try multiple paths for logo loading
    const tryLoadLogo = async () => {
      const paths = [
        "./logo.png",
        "/logo.png",
        "logo.png",
        // Add your deployed logo URL here if you host it separately
        // "https://yourdomain.com/logo.png"
      ];
      
      for (const path of paths) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          await new Promise((resolve, reject) => {
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0);
              setLogoBase64(canvas.toDataURL('image/png'));
              resolve();
            };
            img.onerror = reject;
            img.src = path;
          });
          
          break; // If successful, stop trying other paths
        } catch (err) {
          console.log(`Failed to load logo from ${path}`);
        }
      }
    };
    
    tryLoadLogo();
  }, []);

  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    if (!form.date || !form.studentName || !form.mobile || !form.classVal || !form.course || !form.paymentType || !form.amount) {
      setError("Please fill all required fields.");
      return false;
    }
    if (!/^[0-9]{10}$/.test(form.mobile)) {
      setError("Mobile number must be 10 digits.");
      return false;
    }
    setError("");
    return true;
  };

  const handleGenerate = () => {
    if (!validate()) return;
    generatePDF(form, logoBase64);
  };

  const handleClear = () => {
    setForm({ date: today, studentName: "", mobile: "", classVal: "", course: "", paymentType: "", amount: "", transactionId: "" });
    setError("");
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #4B1A7A 0%, #2d1048 100%)", padding: 24, display: "flex", justifyContent: "center", alignItems: "flex-start", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 640, background: "#fff", borderRadius: 18, boxShadow: "0 24px 64px rgba(0,0,0,0.35)", overflow: "hidden" }}>

        {/* Header with logo */}
        <div style={{ background: "#fff", padding: "18px 28px 14px", textAlign: "center", borderBottom: "3px solid #4B1A7A" }}>
          {logoBase64 ? (
            <img src={logoBase64} alt="Bansal Classes Logo" style={{ maxWidth: 340, width: "100%", height: "auto" }} />
          ) : (
            <div style={{ padding: "20px", fontSize: 24, fontWeight: 700, color: "#4B1A7A" }}>
              BANSAL CLASSES
            </div>
          )}
          <div style={{ marginTop: 8, fontSize: 15, fontWeight: 700, color: "#fff", background: "linear-gradient(135deg, #4B1A7A, #7C3AED)", display: "inline-block", padding: "4px 22px", borderRadius: 20 }}>Payment Receipt Form</div>
        </div>

        {/* Form body */}
        <div style={{ padding: "28px 30px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Input label="Date" id="date" type="date" value={form.date} onChange={change("date")} required />
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Student Name" id="studentName" value={form.studentName} onChange={change("studentName")} placeholder="Full name" required />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Mobile Number" id="mobile" type="tel" value={form.mobile} onChange={change("mobile")} placeholder="10-digit number" required pattern="[0-9]{10}" />
            </div>
            <Select label="Class" id="classVal" value={form.classVal} onChange={change("classVal")} required options={["Class 7","Class 8","Class 9","Class 10","Class 11","Class 12"]} />
            <Select label="Course" id="course" value={form.course} onChange={change("course")} required options={["CBSE","ICSE","SSC","Two Year IIT-JEE","Two Year NEET","Two Year MHT-CET","One Year IIT-JEE","One Year NEET","One Year MHT-CET","NEET Repeater","JEE Repeater","MHT-CET Crash Course"]} />
            <Select label="Payment Type" id="paymentType" value={form.paymentType} onChange={change("paymentType")} required options={["UPI","Cheque","Account Transfer","Cash"]} />
            <Input label="Amount (Rs.)" id="amount" type="number" value={form.amount} onChange={change("amount")} placeholder="0.00" required />
            <div style={{ gridColumn: "1 / -1" }}>
              <Input label="Transaction ID" id="transactionId" value={form.transactionId} onChange={change("transactionId")} placeholder="Optional for Cash / Cheque" />
            </div>
          </div>

          {/* Note */}
          <div style={{ marginTop: 20, background: "#fffbe6", border: "1px solid #f0d040", borderLeft: "4px solid #e6ac00", borderRadius: 6, padding: "10px 14px" }}>
            <span style={{ fontWeight: 700, fontSize: 13 }}>Note: </span>
            <span style={{ fontSize: 13, color: "#555" }}>Fees Once Paid will not be Refundable Under any Circumstances</span>
          </div>

          {/* Error message */}
          {error && (
            <div style={{ marginTop: 12, color: "#c0392b", fontSize: 13, fontWeight: 600, background: "#fdecea", padding: "8px 12px", borderRadius: 6 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
            <button
              onClick={handleClear}
              style={{ flex: 1, padding: "13px 0", border: "2px solid #4B1A7A", background: "#fff", color: "#4B1A7A", borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "background 0.2s" }}
              onMouseEnter={(e) => (e.target.style.background = "#f3eafc")}
              onMouseLeave={(e) => (e.target.style.background = "#fff")}
            >
              Clear Form
            </button>
            <button
              onClick={handleGenerate}
              style={{ flex: 2, padding: "13px 0", border: "none", background: "linear-gradient(135deg, #4B1A7A, #7C3AED)", color: "#fff", borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(75,26,122,0.4)", transition: "transform 0.15s, box-shadow 0.15s" }}
              onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 6px 20px rgba(75,26,122,0.5)"; }}
              onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 14px rgba(75,26,122,0.4)"; }}
            >
              📄 Generate & Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}