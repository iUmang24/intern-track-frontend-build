"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_BASE_URL } from "@/lib/config";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, ArrowLeft } from "lucide-react";

export default function ApplyPage() {

  /* ---------- FORM ---------- */

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    phone: "",
    state: "",
    college_id: "",
    project_id: "",
    program: "",
    source: "",
    github_username: "",
  });

  /* ---------- OTP STATE ---------- */

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState("");

  /* ---------- DROPDOWN DATA ---------- */

  const [states, setStates] = useState<string[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  /* ---------- UI ---------- */

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const selectedProject = projects.find(
    (p) => String(p.id) === formData.project_id
  );

  /* ================= LOAD STATES ================= */

  useEffect(() => {
    fetch(`${API_BASE_URL}/states`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStates(json.data);
      });
  }, []);

  /* ================= OTP SEND ================= */

  const sendOtp = async () => {

    if (!formData.email) {
      setOtpError("Enter email first");
      return;
    }

    setOtpLoading(true);
    setOtpError("");
    setOtpSuccess("");

    try {

      const res = await fetch(`${API_BASE_URL}/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          type: "verify"
        })
      });

      const json = await res.json();

      if (json.success) {
        setOtpSent(true);
        setOtpVerified(false);
        setOtp("");
        setOtpAttempts(0);
        setOtpSuccess("OTP sent successfully");
      } else {
        setOtpError(json.message);
      }

    } catch {
      setOtpError("Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  /* ================= OTP VERIFY ================= */

  const verifyOtp = async () => {

    setOtpLoading(true);
    setOtpError("");
    setOtpSuccess("");

    try {

      const res = await fetch(`${API_BASE_URL}/otp/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          otp
        })
      });

      const json = await res.json();

      if (json.success) {
        setOtpVerified(true);
        setOtpSuccess("Email verified successfully");
      } else {
        setOtpAttempts((prev) => prev + 1);
        setOtpError(json.message);
      }

    } catch {
      setOtpError("Verification failed");
    } finally {
      setOtpLoading(false);
    }
  };

  /* ================= VALIDATION ================= */

  const validateForm = () => {

    const newErrors: Record<string, string> = {};

    if (!formData.full_name.trim())
      newErrors.full_name = "Name is required";

    if (!formData.email.trim())
      newErrors.email = "Email is required";

    if (!otpVerified)
      newErrors.email = "Verify your email first";

    if (!formData.github_username)
      newErrors.github_username = "GitHub username is required";

    if (
      formData.github_username &&
      !/^[a-zA-Z0-9-]{1,39}$/.test(formData.github_username)
    ) {
      newErrors.github_username = "Invalid GitHub username";
    }

    if (!formData.password || formData.password.length < 8)
      newErrors.password = "Minimum 8 characters required";

    if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match";

    if (!/^[6-9]\d{9}$/.test(formData.phone))
      newErrors.phone = "Enter valid Indian mobile number";

    if (!formData.state) newErrors.state = "State required";
    if (!formData.college_id) newErrors.college_id = "College required";
    if (!formData.project_id) newErrors.project_id = "Project required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= FINAL SUBMIT ================= */

  const submitStudent = async () => {

    setIsLoading(true);

    try {

      const res = await fetch(`${API_BASE_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (json.success) {
        window.location.replace("/dashboard");
      } else {
        alert(json.message);
      }

    } catch {
      alert("Server error");
    } finally {
      setIsLoading(false);
      setShowDisclaimer(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setShowDisclaimer(true);
  };

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="w-full max-w-lg mx-auto">

        <Link href="/" className="inline-flex items-center gap-2 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Apply for Internship</CardTitle>
            <CardDescription>Fill details carefully</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* NAME */}
              <div>
                <Label>Full Name</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                />
                {errors.full_name && (<p className="text-xs text-destructive">{errors.full_name}</p>)}
              </div>

              {/* EMAIL + OTP */}
              <div>
                <Label>Email</Label>

                <div className="flex gap-2">
                  <Input
                    disabled={otpVerified}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      setOtpVerified(false);
                      setOtpSent(false);
                      setOtpError("");
                      setOtpSuccess("");
                    }}
                  />

                  {!otpVerified && (
                    <Button
                      type="button"
                      onClick={sendOtp}
                      disabled={otpLoading}
                    >
                      {otpLoading ? <Loader2 className="animate-spin w-4 h-4" /> : "Send OTP"}
                    </Button>
                  )}
                </div>

                {otpSent && !otpVerified && (
                  <div className="mt-3 space-y-2">

                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter OTP"
                        maxLength={6}
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ""))
                        }
                      />

                      <Button
                        type="button"
                        onClick={verifyOtp}
                        disabled={otp.length !== 6}
                      >
                        Verify
                      </Button>
                    </div>

                    <div className="flex justify-between text-xs">
                      <span>Attempts: {otpAttempts}/3</span>
                      <button
                        type="button"
                        className="underline"
                        onClick={sendOtp}
                      >
                        Resend OTP
                      </button>
                    </div>
                  </div>
                )}

                {otpError && (
                  <p className="text-xs text-destructive mt-2">
                    {otpError}
                  </p>
                )}

                {otpSuccess && (
                  <p className="text-xs text-green-600 mt-2">
                    {otpSuccess}
                  </p>
                )}
                {errors.email && (<p className="text-xs text-destructive">{errors.email}</p>)}
              </div>

              {/* GITHUB USERNAME */}
              <div>
                <Label>GitHub Username</Label>
                <Input
                  placeholder="e.g. xyzabc"
                  value={formData.github_username}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      github_username: e.target.value.trim(),
                    })
                  }
                />
                {errors.github_username && (
                  <p className="text-xs text-destructive">
                    {errors.github_username}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
                {errors.password && (<p className="text-xs text-destructive">{errors.password}</p>)}
              </div>

              {/* CONFIRM */}
              <div>
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  value={formData.confirm_password}
                  onChange={(e) =>
                    setFormData({ ...formData, confirm_password: e.target.value })
                  }
                />
                {errors.confirm_password && (<p className="text-xs text-destructive"> {errors.confirm_password} </p>)}
              </div>

              {/* PHONE */}
              <div>
                <Label>Phone</Label>
                <Input
                  maxLength={10}
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value.replace(/\D/g, "")
                    })
                  }
                />
                {errors.phone && (<p className="text-xs text-destructive">{errors.phone}</p>)}
              </div>

              {/* STATE */}
              <div>
                <Label>State</Label>
                <Select
                  value={formData.state}
                  onValueChange={async (value) => {
                    setFormData({ ...formData, state: value, college_id: "" });
                    const res = await fetch(`${API_BASE_URL}/colleges?state=${value}`);
                    const json = await res.json();
                    if (json.success) setColleges(json.data);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.state && (<p className="text-xs text-destructive">{errors.state}</p>)}
              </div>

              {/* COLLEGE */}
              <div>
                <Label>College</Label>
                <Select
                  value={formData.college_id}
                  onValueChange={async (value) => {
                    setFormData({ ...formData, college_id: value });
                    const res = await fetch(`${API_BASE_URL}/projects?id=${value}`);
                    const json = await res.json();
                    if (json.success) setProjects(json.data);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select College" />
                  </SelectTrigger>
                  <SelectContent>
                    {colleges.map(c => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.colleges}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.college_id && (<p className="text-xs text-destructive"> {errors.college_id} </p>)}
              </div>

              {/* PROJECT */}
              <div>
                <Label>Project</Label>
                <Select
                  value={formData.project_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, project_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(p => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.project_id && (<p className="text-xs text-destructive"> {errors.project_id} </p>)}
              </div>

              {selectedProject?.description && (
                <p className="text-sm text-muted-foreground">
                  {selectedProject.description}
                </p>
              )}

              <Button type="submit" className="w-full">
                Submit Application
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>

      {/* DISCLAIMER */}
      <Dialog open={showDisclaimer} onOpenChange={setShowDisclaimer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Important Disclaimer</DialogTitle>
          </DialogHeader>

          <p className="text-sm text-muted-foreground">
            By proceeding, you confirm that all the information provided is accurate and belongs to you. This information will be used for official communication and for issuing certificates after successful completion of the internship. Any incorrect or misleading information may result in account deactivation without prior notice.
          </p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDisclaimer(false)}>
              Cancel
            </Button>

            <Button onClick={submitStudent} disabled={isLoading}>
              {isLoading ? "Processing..." : "Confirm & Continue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
