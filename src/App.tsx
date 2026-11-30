import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import './App.css'

// Benforduv zakon
// Vezmu vsechna cisla a zjistim prvni cislici, nulu na zacatku preskocim. Spocitam kolik cisel zacina jakym cislem. Vypocitam procenta, a pak porovnam s Benfrodem

const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function benfordPercent(digit: number) {
  return Math.log10(1 + 1 / digit) * 100;
}

function firstDigit(value: number) {
  const text = String(Math.abs(value));
  for (const char of text) {
    if (char >= "1" && char <= "9") {
      return Number(char);
    }
  }
  return 0;
}

function getNumbers(csvText: string) {
  const numbers: number[] = [];

  for (const line of csvText.split("\n")) {
    const isCzech = line.includes(";"); // ceske CSV ma srednik a desetinou carku
    const cells = isCzech ? line.split(";") : line.split(",");

    for (const cell of cells) {
      let text = cell.trim().replaceAll('"', "").replaceAll(" ", "");
      if (isCzech) {
        text = text.replace(",", ".");
      }

      const value = Number(text);
      if (text !== "" && isFinite(value) && value !== 0) { // isFinite vyrazuje text, prazdne bunky a infinity
        numbers.push(value);
      }
    }
  }

  return numbers;
}

function App() {
  const [csvText, setCsvText] = useState("");
  const [counts, setCounts] = useState<number[]>([]);
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(false);

  function calculate() {
    const numbers = getNumbers(csvText);
    const newCounts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const number of numbers) {
      newCounts[firstDigit(number)]++;
    }
    setCounts(newCounts);
    setTotal(numbers.length);
    setDone(true);
  }

  function clear() {
    setCsvText("");
    setCounts([]);
    setTotal(0);
    setDone(false);
  }

  const chartData = digits.map((digit) => ({
    cislice: digit,
    data: total > 0 ? Number((counts[digit] / total * 100).toFixed(1)) : 0,
    benford: Number(benfordPercent(digit).toFixed(1)),
  }));

  return (
    <>
      <h1>Benfordův zákon</h1>
      <p>Překopírujte CSV data.</p>

      <textarea
        aria-label='CSV data'
        placeholder='Sem vložte CSV text'
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
      />

      <div className="buttons">
        <button onClick={calculate}>Vypočítat</button>
        <button onClick={clear}>Vymazat</button>
      </div>

      {done && total === 0 && <p>V datech nejsou žádná čísla.</p>}

      {total > 0 && (
        <>
          <p>Počet nalezených čísel: {total}</p>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis dataKey="cislice" />
              <YAxis unit=" %" />
              <Tooltip />
              <Legend />
              <Bar dataKey="data" name="Vaše data" fill="#aa3bff" />
              <Bar dataKey="benford" name="Benford" fill="#9ca3af" />
            </BarChart>
          </ResponsiveContainer>

          <table>
            <thead>
              <tr>
                <th>Číslice</th>
                <th>Počet</th>
                <th>Vaše data</th>
                <th>Benford</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row) => (
                <tr key={row.cislice}>
                  <td>{row.cislice}</td>
                  <td>{counts[row.cislice]}</td>
                  <td>{row.data} %</td>
                  <td>{row.benford} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}

export default App