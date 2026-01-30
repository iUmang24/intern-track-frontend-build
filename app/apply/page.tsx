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
import { Loader2, ArrowLeft, CheckCircle } from "lucide-react";

/* ================= COMPONENT ================= */

export default function ApplyPage() {
  /* ---------- FORM STATE ---------- */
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
  });

  /* ---------- DROPDOWN DATA ---------- */
  const [states, setStates] = useState<string[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  /* ---------- UI STATE ---------- */
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  /* ---------- DERIVED STATE ---------- */
  const selectedProject = projects.find(
    (p) => String(p.id) === formData.project_id
  );

  /* ================= LOAD STATES ================= */

  useEffect(() => {
    fetch(`${API_BASE_URL}/states`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setStates(json.data);
      })
      .catch(console.error);
  }, []);

  /* ================= VALIDATION ================= */

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.full_name.trim())
      newErrors.full_name = "Name is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Minimum 8 characters required";
    }

    if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = "Passwords do not match";
    }

    if (!formData.phone) {
      newErrors.phone = "Contact number is required";
    } else if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number";
    }

    if (!formData.state) newErrors.state = "State is required";
    if (!formData.college_id) newErrors.college_id = "College is required";
    if (!formData.project_id) newErrors.project_id = "Project is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);

    const res = await fetch(`${API_BASE_URL}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    const json = await res.json();
    setIsLoading(false);

    if (json.success) {
      setIsSubmitted(true);
    } else {
      alert(json.message || "Something went wrong");
    }
  };

  /* ================= SUCCESS ================= */

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">
              Application Submitted!
            </h2>
            <p className="text-muted-foreground mb-6">
              Your account is created. Proceed to payment.
            </p>
            <Button asChild className="w-full">
              <Link href="/payment">Continue to Payment</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  /* ================= FORM ================= */

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="w-full max-w-lg mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Apply for Internship</CardTitle>
            <CardDescription>Fill out the form below</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full Name */}
              <div>
                <Label>Full Name</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                />
                {errors.full_name && (
                  <p className="text-xs text-destructive">{errors.full_name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                />
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  value={formData.confirm_password}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirm_password: e.target.value,
                    })
                  }
                />
                {errors.confirm_password && (
                  <p className="text-xs text-destructive">
                    {errors.confirm_password}
                  </p>
                )}
              </div>

              {/* Contact Number */}
              <div>
                <Label>Contact Number</Label>
                <Input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      phone: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  maxLength={10}
                />
                {errors.phone && (
                  <p className="text-xs text-destructive">{errors.phone}</p>
                )}
              </div>

              {/* State */}
              <div>
                <Label>State</Label>
                <Select
                  value={formData.state}
                  onValueChange={async (value) => {
                    setFormData({
                      ...formData,
                      state: value,
                      college_id: "",
                      project_id: "",
                    });

                    setColleges([]);
                    setProjects([]);

                    const res = await fetch(
                      `${API_BASE_URL}/colleges?state=${encodeURIComponent(
                        value
                      )}`
                    );
                    const json = await res.json();

                    if (json.success) setColleges(json.data);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select State" />
                  </SelectTrigger>
                  <SelectContent>
                    {states.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.state && (
                  <p className="text-xs text-destructive">{errors.state}</p>
                )}
              </div>

              {/* College */}
              <div>
                <Label>College</Label>
                <Select
                  value={formData.college_id}
                  onValueChange={async (value) => {
                    setFormData({
                      ...formData,
                      college_id: value,
                      project_id: "",
                    });

                    const res = await fetch(
                      `${API_BASE_URL}/projects?id=${value}`
                    );
                    const json = await res.json();

                    if (json.success) setProjects(json.data);
                  }}
                  disabled={!formData.state}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select College" />
                  </SelectTrigger>
                  <SelectContent>
                    {colleges.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.colleges}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.college_id && (
                  <p className="text-xs text-destructive">
                    {errors.college_id}
                  </p>
                )}
              </div>

              {/* Project */}
              <div>
                <Label>Project</Label>
                <Select
                  value={formData.project_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, project_id: value })
                  }
                  disabled={!formData.college_id}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.project_id && (
                  <p className="text-xs text-destructive">
                    {errors.project_id}
                  </p>
                )}
              </div>

              {/* Project Description (CONDITIONAL) */}
              {selectedProject?.description && (
                <div className="text-sm text-muted-foreground">
                  <Label>Description</Label>
                  <p className="mt-1">{selectedProject.description}</p>
                </div>
              )}

              {/* Source */}
              <div>
                <Label>How did you hear about us?</Label>
                <Input
                  value={formData.source}
                  onChange={(e) =>
                    setFormData({ ...formData, source: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
