import { useState } from "react";
import { Button } from "../ui/button";
import * as XLSX from "xlsx-js-style";

function ExportData({ fileName }: { fileName: string }) {
  const [loading, setLoading] = useState(false);
  const handleExport = async () => {
    try {
      setLoading(true);
      // getting the date
      const today = new Date();
      const date = `${today.getDate()}_${
        today.getMonth() + 1
      }_${today.getFullYear()}`;

      // fake data
      const data = [
        { id: 1, name: "John Doe", department: "Engineering", salary: 85000 },
        { id: 2, name: "Jane Smith", department: "Marketing", salary: 72000 },
        {
          id: 3,
          name: "Michael Johnson",
          department: "Finance",
          salary: 93000,
        },
        {
          id: 4,
          name: "Emily Davis",
          department: "Human Resources",
          salary: 68000,
        },
        { id: 5, name: "David Wilson", department: "Product", salary: 99000 },
      ];

      // convert array to sheet
      const worksheet = XLSX.utils.json_to_sheet(data);
      console.log(worksheet);

      // styling
      const headerStyle = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "442518" } },
        alignment: { horizontal: "center", vertical: "center" },
      };
      // center cells
      const centerAlign = {
        alignment: { horizontal: "center", vertical: "center" },
      };
      const range = XLSX.utils.decode_range(worksheet["!ref"]!);
      for (let R = 1; R <= range.e.r; ++R) {
        for (let C = 0; C <= range.e.c; ++C) {
          const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
          if (worksheet[cellRef]) {
            worksheet[cellRef].s = { ...worksheet[cellRef].s, ...centerAlign };
          }
        }
      }

      const headerKeys = Object.keys(data[0]);
      headerKeys.forEach((_, index) => {
        const cellRef = XLSX.utils.encode_cell({ r: 0, c: index }); // row 0 = header row
        if (worksheet[cellRef]) worksheet[cellRef].s = headerStyle;
      });

      worksheet["!cols"] = Array(headerKeys.length).fill({ wch: 25 });

      // Create new workbook
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, `${fileName}_${date}`);
      // downloading
      XLSX.writeFile(workbook, `${fileName}_${date}.xlsx`);
      setLoading(false);
    } catch (e) {
      console.log(e);
      setLoading(false);
    }
  };
  return (
    <Button
      variant={"outline"}
      onClick={handleExport}
      isLoading={loading}
      className="bg-[#442518]"
    >
      export
    </Button>
  );
}

export default ExportData;
