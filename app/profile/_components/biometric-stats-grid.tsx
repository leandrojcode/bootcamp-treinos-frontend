"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BicepsFlexed, Pencil, Ruler, User, Weight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface BiometricStatsGridProps {
  weightInGrams: number | null;
  heightInCentimeters: number | null;
  bodyFatPercentage: number | null;
  age: number | null;
}

export const BiometricStatsGrid = ({
  weightInGrams,
  heightInCentimeters,
  bodyFatPercentage,
  age,
}: BiometricStatsGridProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [weightInput, setWeightInput] = useState("");
  const [heightInput, setHeightInput] = useState("");
  const [bodyFatInput, setBodyFatInput] = useState("");
  const [ageInput, setAgeInput] = useState("");

  const openModal = () => {
    setWeightInput(
      weightInGrams !== null ? (weightInGrams / 1000).toFixed(1) : ""
    );
    setHeightInput(
      heightInCentimeters !== null ? String(heightInCentimeters) : ""
    );
    setBodyFatInput(
      bodyFatPercentage !== null ? String(bodyFatPercentage) : ""
    );
    setAgeInput(age !== null ? String(age) : "");
    setErrorMessage(null);
    setIsOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedWeightKg = Number(weightInput.replace(",", "."));
    const parsedHeightCm = Number(heightInput.replace(",", "."));
    const parsedBodyFat = Number(bodyFatInput.replace(",", "."));
    const parsedAge = Number(ageInput);

    if (
      !Number.isFinite(parsedWeightKg) ||
      parsedWeightKg < 20 ||
      parsedWeightKg > 350
    ) {
      setErrorMessage("Informe um peso válido entre 20 e 350 kg.");
      return;
    }

    if (
      !Number.isFinite(parsedHeightCm) ||
      parsedHeightCm < 100 ||
      parsedHeightCm > 250
    ) {
      setErrorMessage("Informe uma altura válida entre 100 e 250 cm.");
      return;
    }

    if (
      !Number.isFinite(parsedBodyFat) ||
      parsedBodyFat < 2 ||
      parsedBodyFat > 70
    ) {
      setErrorMessage("Informe um percentual de gordura entre 2% e 70%.");
      return;
    }

    if (!Number.isInteger(parsedAge) || parsedAge < 12 || parsedAge > 120) {
      setErrorMessage("Informe uma idade válida entre 12 e 120 anos.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          weightInGrams: Math.round(parsedWeightKg * 1000),
          heightInCentimeters: Math.round(parsedHeightCm),
          bodyFatPercentage: parsedBodyFat,
          age: parsedAge,
        }),
      });

      if (!response.ok) {
        setErrorMessage("Não foi possível salvar os dados. Tente novamente.");
        setIsSaving(false);
        return;
      }

      setIsOpen(false);
      router.refresh();
    } catch {
      setErrorMessage("Erro de conexão ao salvar os dados.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayWeight =
    weightInGrams !== null ? (weightInGrams / 1000).toFixed(1) : "--";
  const displayHeight = heightInCentimeters ?? "--";
  const displayBodyFat =
    bodyFatPercentage !== null ? `${bodyFatPercentage}%` : "--";
  const displayAge = age ?? "--";

  const cards = [
    { key: "weight", value: displayWeight, label: "KG", icon: Weight },
    { key: "height", value: displayHeight, label: "CM", icon: Ruler },
    { key: "bodyFat", value: displayBodyFat, label: "GC", icon: BicepsFlexed },
    { key: "age", value: displayAge, label: "ANOS", icon: User },
  ];

  return (
    <>
      <section className="grid grid-cols-2 gap-3">
        {cards.map(({ key, value, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={openModal}
            aria-label={`Editar ${label}`}
            className="group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl bg-muted/60 p-5 text-center transition-colors hover:bg-muted active:scale-[0.98]"
          >
            <Pencil className="absolute top-3 right-3 h-3.5 w-3.5 text-muted-foreground/60 transition-colors group-hover:text-primary" />
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-tight">
              {value}
            </span>
            <span className="mt-0.5 text-[11px] font-medium uppercase text-muted-foreground">
              {label}
            </span>
          </button>
        ))}
      </section>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-60 mx-auto flex max-w-md items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full rounded-2xl border border-border bg-card p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-base font-bold tracking-tight">
                Atualizar medidas
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 cursor-pointer rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  Peso (kg)
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={weightInput}
                    onChange={(event) => setWeightInput(event.target.value)}
                    placeholder="78.5"
                    className="h-10 rounded-xl bg-muted/60 text-sm text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  Altura (cm)
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={heightInput}
                    onChange={(event) => setHeightInput(event.target.value)}
                    placeholder="178"
                    className="h-10 rounded-xl bg-muted/60 text-sm text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  Gordura (%)
                  <Input
                    type="text"
                    inputMode="decimal"
                    value={bodyFatInput}
                    onChange={(event) => setBodyFatInput(event.target.value)}
                    placeholder="16"
                    className="h-10 rounded-xl bg-muted/60 text-sm text-foreground"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
                  Idade (anos)
                  <Input
                    type="text"
                    inputMode="numeric"
                    value={ageInput}
                    onChange={(event) => setAgeInput(event.target.value)}
                    placeholder="28"
                    className="h-10 rounded-xl bg-muted/60 text-sm text-foreground"
                  />
                </label>
              </div>

              {errorMessage && (
                <p className="text-xs font-medium text-destructive">
                  {errorMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSaving}
                className="mt-1 h-11 w-full cursor-pointer rounded-full bg-indigo-600 font-semibold text-white! shadow-md hover:bg-indigo-500"
              >
                {isSaving ? "Salvando..." : "Salvar alterações"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};