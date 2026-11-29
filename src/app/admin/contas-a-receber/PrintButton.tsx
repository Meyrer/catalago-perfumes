'use client';

import styles from './relatorio.module.css';

export default function PrintButton() {
  return <button type="button" className={styles.print} onClick={async () => {
    await document.fonts.ready;
    window.print();
  }}>Imprimir ou salvar em PDF</button>;
}
