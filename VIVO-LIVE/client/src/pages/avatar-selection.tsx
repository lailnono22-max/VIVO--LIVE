import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { updateUserProfile } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Sparkles, User, UserCircle, Globe } from "lucide-react";

const MALE_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&backgroundColor=c0aede",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Oliver&backgroundColor=d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Max&backgroundColor=ffd5dc",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack&backgroundColor=ffdfbf",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sam&backgroundColor=c7e9c0",
];

const FEMALE_AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna&backgroundColor=ffd5dc",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Bella&backgroundColor=c0aede",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophie&backgroundColor=b6e3f4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma&backgroundColor=ffdfbf",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Mia&backgroundColor=d1d4f9",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=Lily&backgroundColor=c7e9c0",
];

const COUNTRIES = [
  { code: "EG", name: "مصر", flag: "🇪🇬" },
  { code: "SA", name: "السعودية", flag: "🇸🇦" },
  { code: "AE", name: "الإمارات", flag: "🇦🇪" },
  { code: "KW", name: "الكويت", flag: "🇰🇼" },
  { code: "QA", name: "قطر", flag: "🇶🇦" },
  { code: "BH", name: "البحرين", flag: "🇧🇭" },
  { code: "OM", name: "عمان", flag: "🇴🇲" },
  { code: "JO", name: "الأردن", flag: "🇯🇴" },
  { code: "LB", name: "لبنان", flag: "🇱🇧" },
  { code: "SY", name: "سوريا", flag: "🇸🇾" },
  { code: "IQ", name: "العراق", flag: "🇮🇶" },
  { code: "YE", name: "اليمن", flag: "🇾🇪" },
  { code: "MA", name: "المغرب", flag: "🇲🇦" },
  { code: "DZ", name: "الجزائر", flag: "🇩🇿" },
  { code: "TN", name: "تونس", flag: "🇹🇳" },
  { code: "LY", name: "ليبيا", flag: "🇱🇾" },
  { code: "SD", name: "السودان", flag: "🇸🇩" },
  { code: "PS", name: "فلسطين", flag: "🇵🇸" },
];

export default function AvatarSelection() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  const [gender, setGender] = useState<"male" | "female">("male");
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");
  const [displayName, setDisplayName] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const avatars = gender === "male" ? MALE_AVATARS : FEMALE_AVATARS;

  const handleNext = () => {
    if (!selectedAvatar) {
      toast({
        title: "اختر صورة رمزية",
        description: "يجب اختيار صورة رمزية للمتابعة",
        variant: "destructive",
      });
      return;
    }
    setStep(2);
  };

  const handleComplete = async () => {
    if (!displayName || !country) {
      toast({
        title: "أكمل البيانات",
        description: "يجب إدخال الاسم واختيار الدولة",
        variant: "destructive",
      });
      return;
    }

    if (!user) {
      toast({
        title: "خطأ",
        description: "لم يتم العثور على المستخدم",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await updateUserProfile(user.id, {
        avatar: selectedAvatar,
        display_name: displayName,
        bio: `${COUNTRIES.find(c => c.code === country)?.flag || ""} ${COUNTRIES.find(c => c.code === country)?.name || country}`,
      });
      await refreshUser();
      
      toast({
        title: "تم بنجاح! 🎉",
        description: "تم إعداد حسابك بنجاح",
      });
      
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "خطأ",
        description: error.message || "حدث خطأ أثناء الحفظ",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-black flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-500/10 animate-pulse" />
      
      <div className="max-w-md w-full relative">
        <Card className="glass-dark border-purple-500/20 backdrop-blur-xl p-6">
          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`h-2 w-16 rounded-full transition-all duration-300 ${step === 1 ? 'gradient-purple' : 'bg-purple-500'}`} />
            <div className={`h-2 w-16 rounded-full transition-all duration-300 ${step === 2 ? 'gradient-purple' : 'glass'}`} />
          </div>

          {step === 1 ? (
            <>
              {/* Step 1: Avatar Selection */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-purple mb-4">
                  <UserCircle className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold mb-2">اختر صورتك الرمزية</h1>
                <p className="text-muted-foreground text-sm">
                  اختر الصورة التي تمثلك
                </p>
              </div>

              {/* Gender Toggle */}
              <div className="flex gap-2 mb-6 glass rounded-full p-1">
                <Button
                  variant={gender === "male" ? "default" : "ghost"}
                  className={`flex-1 rounded-full transition-all duration-300 ${
                    gender === "male" ? "gradient-purple shadow-lg" : ""
                  }`}
                  onClick={() => setGender("male")}
                >
                  <User className="h-4 w-4 ml-2" />
                  ذكر
                </Button>
                <Button
                  variant={gender === "female" ? "default" : "ghost"}
                  className={`flex-1 rounded-full transition-all duration-300 ${
                    gender === "female" ? "gradient-pink shadow-lg" : ""
                  }`}
                  onClick={() => setGender("female")}
                >
                  <UserCircle className="h-4 w-4 ml-2" />
                  أنثى
                </Button>
              </div>

              {/* Avatar Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {avatars.map((avatar, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative aspect-square rounded-xl overflow-hidden transition-all duration-300 ${
                      selectedAvatar === avatar
                        ? "ring-4 ring-purple-500 scale-105 shadow-lg shadow-purple-500/50"
                        : "glass hover:scale-105 hover:shadow-lg"
                    }`}
                  >
                    <img
                      src={avatar}
                      alt={`Avatar ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {selectedAvatar === avatar && (
                      <div className="absolute inset-0 bg-purple-500/20 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full gradient-purple flex items-center justify-center">
                          <Sparkles className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleNext}
                disabled={!selectedAvatar}
                className="w-full gradient-purple py-6 text-lg"
              >
                التالي
              </Button>
            </>
          ) : (
            <>
              {/* Step 2: Name and Country */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full gradient-purple mb-4">
                  <Globe className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold mb-2">أكمل بياناتك</h1>
                <p className="text-muted-foreground text-sm">
                  أدخل اسمك واختر دولتك
                </p>
              </div>

              {/* Selected Avatar Preview */}
              <div className="flex justify-center mb-6">
                <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-purple-500/50">
                  <img src={selectedAvatar} alt="Selected avatar" className="w-full h-full object-cover" />
                </div>
              </div>

              {/* Name Input */}
              <div className="space-y-2 mb-4">
                <Label htmlFor="displayName">الاسم</Label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="أدخل اسمك"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="glass text-center text-lg"
                />
              </div>

              {/* Country Select */}
              <div className="space-y-2 mb-6">
                <Label htmlFor="country">الدولة</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger className="glass text-center">
                    <SelectValue placeholder="اختر دولتك" />
                  </SelectTrigger>
                  <SelectContent className="glass-dark max-h-60">
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="flex items-center gap-2">
                          <span className="text-xl">{c.flag}</span>
                          <span>{c.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  onClick={handleComplete}
                  disabled={!displayName || !country || loading}
                  className="w-full gradient-purple py-6 text-lg"
                >
                  {loading ? "جاري الحفظ..." : "إنهاء"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="w-full"
                >
                  رجوع
                </Button>
              </div>
            </>
          )}
        </Card>

        <p className="text-center text-xs text-gray-400 mt-4">
          {step === 1 ? "يمكنك تغيير الصورة الرمزية لاحقاً من الإعدادات" : "يمكنك تحديث بياناتك في أي وقت"}
        </p>
      </div>
    </div>
  );
}
