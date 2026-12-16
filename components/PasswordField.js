"use client";
import { useState } from "react";
import { IconEye, IconEyeOff } from "./icons";

export default function PasswordField({ id, value, onChange, placeholder, autoComplete, minLength }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input id={id} type={show ? "text" : "password"} required minLength={minLength} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={onChange} />
      <button type="button" className="pw-toggle" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
        {show ? <IconEyeOff size={18} /> : <IconEye size={18} />}
      </button>
    </div>
  );
}
