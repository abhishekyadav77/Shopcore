import { useEffect } from "react";

export default function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} | ShopCore`;
    return () => {
      document.title = "ShopCore";
    };
  }, [title]);
}