import { NextRequest, NextResponse } from "next/server";
import { generateSubmissionSummary } from "@/lib/gemini";
import { saveSubmissionToSheetOrFallback } from "@/lib/storage";
import { EVENT_CHOICES, FormSubmissionRecord } from "@/lib/types";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload. Please check your inputs." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const choice = typeof body.choice === "string" ? body.choice.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    const fieldErrors: Record<string, string> = {};
    if (!name) {
      fieldErrors.name = "Please enter your full name.";
    }
    if (!email) {
      fieldErrors.email = "Please enter your email address.";
    } else if (!isValidEmail(email)) {
      fieldErrors.email = "Please enter a valid email address (for example, name@school.edu).";
    }
    if (!choice) {
      fieldErrors.choice = "Please select an option from the dropdown.";
    } else if (!(EVENT_CHOICES as readonly string[]).includes(choice)) {
      fieldErrors.choice = "Please choose a valid event option from the list.";
    }
    if (!message) {
      fieldErrors.message = "Please write a message before submitting.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        {
          error: "Please fill in all required fields correctly.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const aiSummary = await generateSubmissionSummary({
      name,
      choice,
      message,
    });

    const now = new Date();
    const formattedDate = now.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const record: FormSubmissionRecord = {
      id: `sub_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      date: formattedDate,
      name,
      email,
      choice,
      message,
      aiSummary,
    };

    const storageTarget = await saveSubmissionToSheetOrFallback(record);

    return NextResponse.json(
      {
        message: "Thank you! Your response has been saved.",
        submission: {
          ...record,
          storageTarget,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error processing form submission:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while saving your submission. Please try again.",
      },
      { status: 500 }
    );
  }
}
