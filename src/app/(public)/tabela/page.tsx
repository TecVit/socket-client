"use client";

import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import "./style.css";

interface AssetData {
  ticker: string;
  name: string;
  currentPrice: number;
  dailyChangePercent: number;
  dividendYield?: number;
  updatedAt: string;
}

export default function AssetTable() {
  const [assets, setAssets] = useState<AssetData[]>([]);
  const [updatedTickers, setUpdatedTickers] = useState<string[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_URL!; // write in .env.local
    const port = process.env.NEXT_PUBLIC_PORT!; // write in .env.local
    const newSocket = io(`${url}:${port}`); // Socket Node.js
    setSocket(newSocket);

    newSocket.on("connect", () => console.log("✅ Conectado ao servidor"));

    newSocket.on("updateClient", (updatedAsset: AssetData) => {
      setAssets(prev => {
        const index = prev.findIndex(a => a.ticker === updatedAsset.ticker);
        let newAssets: AssetData[];
        if (index >= 0) {
          newAssets = [...prev];
          newAssets[index] = updatedAsset;
        } else {
          newAssets = [...prev, updatedAsset];
        }
        return newAssets;
      });

      setUpdatedTickers(prev => [...prev, updatedAsset.ticker]);
      setTimeout(() => {
        setUpdatedTickers(prev => prev.filter(t => t !== updatedAsset.ticker));
      }, 1000);
    });

    return () => {
      newSocket.disconnect(); // cleanup correto
    };
  }, []);

  return (
    <main className="container-dashboard">
      <section className="content-dashboard">
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nome</th>
              <th>Preço</th>
              <th>Variação (%)</th>
              <th>Rend. Dividendos</th>
            </tr>
          </thead>
          <tbody>
            {assets.length > 0 ? (
              assets.map(asset => {
                const isUpdated = updatedTickers.includes(asset.ticker);
                return (
                  <tr key={asset.ticker} className={isUpdated ? "updated" : ""}>
                    <td>{asset.ticker}</td>
                    <td>{asset.name}</td>
                    <td>R${asset.currentPrice.toFixed(2)}</td>
                    <td className={asset.dailyChangePercent >= 0 ? "positive" : "negative"}>
                      {asset.dailyChangePercent.toFixed(2)}
                    </td>
                    <td>{asset.dividendYield ?? "-"}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={10}>Nenhum ativo encontrado</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}