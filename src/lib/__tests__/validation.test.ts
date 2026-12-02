import { describe, expect, it } from "vitest";
import {
  hasErrors,
  validateBoard,
  validateBoardItem,
  validateContact,
  validateEmail,
  validateLogin,
  validatePassword,
  validateRegister,
  validateReminder,
  validateRequired,
} from "@/lib/utils/validation";

describe("field validators", () => {
  it("validateRequired rejects empty input", () => {
    expect(validateRequired("   ", "Name")).toBe("Name is required.");
    expect(validateRequired("Ada", "Name")).toBeNull();
  });

  it("validateEmail accepts real addresses and rejects junk", () => {
    expect(validateEmail("a@b.co")).toBeNull();
    expect(validateEmail("user+tag@example.com")).toBeNull();
    expect(validateEmail("")).toMatch(/required/i);
    expect(validateEmail("not-an-email")).toMatch(/valid email/i);
    expect(validateEmail("a@b")).toMatch(/valid email/i);
    expect(validateEmail("a b@c.com")).toMatch(/valid email/i);
  });

  it("validatePassword enforces length, letter and number", () => {
    expect(validatePassword("short1")).toMatch(/8 characters/);
    expect(validatePassword("alllettersonly")).toMatch(/number/);
    expect(validatePassword("12345678")).toMatch(/letter/);
    expect(validatePassword("goodPass1")).toBeNull();
  });
});

describe("validateRegister", () => {
  const base = {
    displayName: "Ada Lovelace",
    email: "ada@example.com",
    password: "goodPass1",
    confirmPassword: "goodPass1",
    agreeTerms: true,
  };

  it("returns no errors for valid input", () => {
    expect(hasErrors(validateRegister(base))).toBe(false);
  });

  it("flags mismatched passwords", () => {
    const errors = validateRegister({ ...base, confirmPassword: "different1" });
    expect(errors.confirmPassword).toMatch(/do not match/i);
  });

  it("flags missing terms agreement", () => {
    const errors = validateRegister({ ...base, agreeTerms: false });
    expect(errors.agreeTerms).toMatch(/agree/i);
  });

  it("flags every empty field", () => {
    const errors = validateRegister({
      displayName: "",
      email: "",
      password: "",
      confirmPassword: "",
      agreeTerms: false,
    });
    expect(Object.keys(errors)).toEqual(
      expect.arrayContaining(["displayName", "email", "password", "confirmPassword", "agreeTerms"])
    );
  });

  it("rejects over-long display names", () => {
    const errors = validateRegister({ ...base, displayName: "x".repeat(61) });
    expect(errors.displayName).toMatch(/60 characters/);
  });
});

describe("validateLogin", () => {
  it("requires both fields", () => {
    const errors = validateLogin({ email: "", password: "" });
    expect(errors.email).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it("accepts valid credentials shape", () => {
    expect(hasErrors(validateLogin({ email: "a@b.co", password: "x" }))).toBe(false);
  });
});

describe("validateContact", () => {
  const base = {
    name: "Sam",
    email: "sam@example.com",
    subject: "general",
    message: "This is a long enough message for the form to accept it.",
  };

  it("accepts a well-formed message", () => {
    expect(hasErrors(validateContact(base))).toBe(false);
  });

  it("requires a minimum message length", () => {
    const errors = validateContact({ ...base, message: "too short" });
    expect(errors.message).toMatch(/20 characters/);
  });

  it("requires a subject", () => {
    const errors = validateContact({ ...base, subject: "" });
    expect(errors.subject).toBeDefined();
  });
});

describe("validateReminder", () => {
  it("requires a title and a valid date", () => {
    const errors = validateReminder({ title: "", description: "", scheduledAt: "" });
    expect(errors.title).toBeDefined();
    expect(errors.scheduledAt).toBeDefined();
  });

  it("rejects unparseable dates", () => {
    const errors = validateReminder({
      title: "Take meds",
      description: "",
      scheduledAt: "not-a-date",
    });
    expect(errors.scheduledAt).toMatch(/not valid/);
  });

  it("accepts a valid reminder", () => {
    const errors = validateReminder({
      title: "Take meds",
      description: "with water",
      scheduledAt: "2030-01-01T09:00",
    });
    expect(hasErrors(errors)).toBe(false);
  });
});

describe("validateBoard / validateBoardItem", () => {
  it("requires board title", () => {
    expect(validateBoard({ title: "" }).title).toBeDefined();
  });

  it("requires both tile fields and caps lengths", () => {
    const errors = validateBoardItem({ label: "", spokenText: "" });
    expect(errors.label).toBeDefined();
    expect(errors.spokenText).toBeDefined();
    const tooLong = validateBoardItem({ label: "x".repeat(41), spokenText: "y".repeat(201) });
    expect(tooLong.label).toMatch(/40 characters/);
    expect(tooLong.spokenText).toMatch(/200 characters/);
  });
});
