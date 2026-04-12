import React from "react";
import { Link } from "react-router-dom";

/**
 * Mengekstrak seluruh hashtag dari sebuah teks
 * @param {string} text - Konten teks yang akan diekstrak
 * @returns {string[]} Array berisi hashtag unik
 */
export const extractHashtags = (text) => {
  if (!text) return [];
  const regex = /#[\w]+/g;
  const matches = text.match(regex);
  return matches ? [...new Set(matches)] : [];
};

/**
 * Merender teks biasa menjadi elemen React (mengubah hashtag menjadi Link interaktif)
 * @param {string} text - Teks asli dari thread
 * @param {Function} onHashtagClick - Opsional callback jika ingin handle dinamis
 * @returns {JSX.Element[]} Array elemen font / link
 */
export const renderTextWithHashtags = (text, onHashtagClick = null) => {
  if (!text) return null;
  
  const words = text.split(/(\s+)/); // Pisah per spasi tap pertahankan spasi
  
  return words.map((word, index) => {
    if (word.match(/^#[\w]+/)) {
      return (
        <span 
          key={index} 
          className="hashtag"
          onClick={() => {
             if (onHashtagClick) onHashtagClick(word); // Menangkap klik untuk search / filter
          }}
        >
          {word}
        </span>
      );
    }
    return <React.Fragment key={index}>{word}</React.Fragment>;
  });
};