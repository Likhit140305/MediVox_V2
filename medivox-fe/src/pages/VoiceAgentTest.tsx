import { useState } from "react";
import { Room, RoomEvent } from "livekit-client";
import { Button } from "../components/ui/Button";
import { Mic, MicOff } from "lucide-react";

function VoiceAgentTest() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">AI Receptionist Settings</h2>
        <p className="text-sm text-slate-500 mt-1">Configure your AI agent's behavior, voice, and greetings.</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Agent Persona & Prompt</h3>
          <p className="text-sm text-slate-500 mt-1">
            Customize how the AI answers the phone and interacts with your patients.
          </p>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Greeting Prompt (Coming Soon)
          </label>
          <textarea
            readOnly
            className="w-full min-h-[150px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 cursor-not-allowed focus:outline-none"
            value={"You are a helpful medical receptionist for Medivox Care Center handling incoming calls from patients.\n\nYour main tasks are:\n1. Schedule, reschedule, or cancel appointments.\n2. If an appointment slot is unavailable or the doctor is away, suggest the next available slot.\n3. If there are multiple doctors, always ask the patient which doctor they want to book with.\n\nUse the provided tools to fetch available slots and manage appointments."}
          />
          <p className="text-xs text-slate-400">
            Note: This feature is currently a placeholder. The agent's prompt is securely hardcoded in the backend to ensure stability.
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            disabled
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white opacity-50 cursor-not-allowed"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

export default VoiceAgentTest;
