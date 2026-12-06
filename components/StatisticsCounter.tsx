'use client';

import { useEffect, useState } from 'react';

export default function StatisticsCounter({ value }: { value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    const intervalTime = duration / steps;

    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;

      if (currentStep >= steps) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(increment * currentStep));
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [value]);

  return <>{count.toLocaleString('en-US')}+</>;
}
