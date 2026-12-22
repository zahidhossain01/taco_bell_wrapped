import { useCountUp } from '../hooks/useCountUp'

interface Props {
  value: number
  format?: (v: number) => string
}

export function CountUp({ value, format = (v) => Math.round(v).toLocaleString('en-US') }: Props) {
  const v = useCountUp(value)
  return <>{format(v)}</>
}
