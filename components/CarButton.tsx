"use client";

import { useMyCar } from "@/lib/my-car";
import { openCarPicker } from "@/lib/events";
import { carName } from "@/lib/data";
import { Car } from "@/components/Icons";

export default function CarButton({ className = "btn btn-white" }: { className?: string }) {
  const car = useMyCar();
  return (
    <button type="button" className={className} onClick={openCarPicker}>
      <Car />
      {car ? (
        <span>
          Makina jote: <b>{carName(car)}</b>
        </span>
      ) : (
        "Zgjidh makinën tënde"
      )}
    </button>
  );
}
