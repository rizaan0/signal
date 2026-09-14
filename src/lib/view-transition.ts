export function onTransitionChange(listener: (active: boolean) => void): () => void {
  const onStart = () => listener(true);
  const onEnd = () => listener(false);
  document.addEventListener("viewtransitionstart", onStart);
  document.addEventListener("viewtransitionend", onEnd);
  return () => {
    document.removeEventListener("viewtransitionstart", onStart);
    document.removeEventListener("viewtransitionend", onEnd);
  };
}
