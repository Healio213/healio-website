import React from 'react';

/** Voller Hinweis unter jeder Modellrechnung (Regel vom 14.07.2026). */
const ModellHinweis = ({ className = '', mitGuthaben = false }) => (
  <p className={`text-base leading-7 text-slate-600 ${className}`}>
    Unverbindliche Modellrechnung für ein Depot ohne Garantie, keine Zusage. Angenommen sind 1, 4 oder 6 Prozent Wertzuwachs im Jahr nach Kosten, gleichbleibende Beiträge bis 67 und die Grundzulage nach heutiger Regel.
    {mitGuthaben ? ' Dein Guthaben ist als voll übertragen gerechnet, ohne Kosten für den Umzug.' : ''}
    {' '}Kinderzulagen, Steuern und Inflation sind nicht eingerechnet. Der Wert kann schwanken, auch Verluste sind möglich. Frühere Wertentwicklungen sind kein verlässlicher Hinweis auf künftige Ergebnisse. Das Geld ist grundsätzlich bis zur Rente gebunden.
  </p>
);

export default ModellHinweis;
