"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { BD_DISTRICTS } from "@/lib/districts";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AppProviders";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [role, setRole] = useState<"user" | "operator">("user");
  const [farmName, setFarmName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const target =
        user.role === "admin"
          ? "/dashboard/admin"
          : user.role === "operator"
          ? "/dashboard/operator"
          : "/dashboard/user";
      router.replace(target);
    }
  }, [loading, user, router]);

  const validatePassword = (val: string) => {
    if (val.length < 6) {
      return "Password must be at least 6 characters";
    }
    if (!/[A-Z]/.test(val)) {
      return "Password must contain at least one uppercase letter";
    }
    if (!/[a-z]/.test(val)) {
      return "Password must contain at least one lowercase letter";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdErr = validatePassword(password);
    if (pwdErr) {
      setPasswordError(pwdErr);
      return;
    }
    setPasswordError("");

    if (role === "operator" && !farmName.trim()) {
      toast.error("Farm / Group Name is required for operators");
      return;
    }

    setSubmitting(true);
    try {
      const signUpPayload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
        district,
        farmName: role === "operator" ? farmName.trim() : "",
      } as Parameters<typeof authClient.signUp.email>[0];

      const res = await authClient.signUp.email(signUpPayload);

      if (res.error) {
        toast.error(res.error.message || "Registration failed");
        return;
      }

      await refreshUser(res.data?.token ?? undefined);
      toast.success("Account created successfully!");
      router.push(role === "operator" ? "/dashboard/operator" : "/dashboard/user");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6">
        <Logo />
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Your Account</CardTitle>
          <CardDescription>
            Join KrishiHaat as a Buyer or a Farmer Group Operator
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Abdur Rahim"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(validatePassword(e.target.value));
                }}
                required
              />
              {passwordError && (
                <p className="text-xs font-medium text-destructive">{passwordError}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="district">District</Label>
                <Select
                  id="district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {BD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role">Account Type</Label>
                <Select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as "user" | "operator")}
                >
                  <option value="user">User (Buyer)</option>
                  <option value="operator">Operator (Farmer group)</option>
                </Select>
              </div>
            </div>

            {role === "operator" && (
              <div className="space-y-1.5">
                <Label htmlFor="farmName">Farm / Group Name</Label>
                <Input
                  id="farmName"
                  placeholder="e.g. Barind Mango Growers"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  required
                />
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              <UserPlus className="h-4 w-4" />
              {submitting ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
