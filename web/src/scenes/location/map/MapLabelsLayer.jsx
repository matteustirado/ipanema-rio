import { memo } from 'react';
import { useCopy } from '../../../i18n/useTranslation';
import { LOCATION_COPY } from '../locationCopy';

export const MapLabelsLayer = memo(function MapLabelsLayer({
  isDaytime,
  metroCompactLabel,
  temperature,
}) {
  const copy = useCopy(LOCATION_COPY).labels;

  const labelHalo = {
    paintOrder: 'stroke',
    stroke: isDaytime ? '#0A1C16' : '#050C09',
    strokeWidth: 3.5,
    strokeLinejoin: 'round',
  };

  const tempPrefix = Number.isFinite(temperature) ? `(${temperature}ºC) ` : '';

  return (
    <g>
      <g
        fontSize="8.5"
        letterSpacing="0.14em"
        fontFamily="Inter Tight, sans-serif"
        style={labelHalo}
      >
        <text x="68" y="45" fill="#DFC38D" fontWeight="500">
          {copy.nascimentoSilva}
        </text>
        <text
          x="70"
          y="79.5"
          fontSize="7.4"
          fill={isDaytime ? '#D7D1C5' : '#A7A092'}
        >
          {copy.redentor}
        </text>
        <text x="68" y="115" fill={isDaytime ? '#E3DDD0' : '#C8C1B4'}>
          {copy.baraoDaTorre}
        </text>
        <text x="200" y="195" fill="#F5F0E6" fontWeight="600">
          {copy.viscondeDePiraja}
        </text>
        <text x="235" y="273" fill={isDaytime ? '#D7D1C5' : '#B9B2A3'}>
          {copy.prudenteDeMorais}
        </text>
        <text x="255" y="341" fill="#EAE4D8" fontWeight="500">
          {copy.vieiraSouto}
        </text>
      </g>

      <g
        fontSize="8"
        letterSpacing="0.13em"
        fontFamily="Inter Tight, sans-serif"
        style={labelHalo}
      >
        <text
          x="53"
          y="324"
          fill={isDaytime ? '#C8C1B4' : '#8F8A7E'}
          transform="rotate(-90 53 324)"
        >
          {copy.mariaQuiteria}
        </text>
        <text
          x="179"
          y="324"
          fill={isDaytime ? '#D7D1C5' : '#9C9689'}
          transform="rotate(-90 179 324)"
        >
          {copy.joanaAngelica}
        </text>
        <text
          x="297"
          y="178"
          fill={isDaytime ? '#D7D1C5' : '#9C9689'}
          transform="rotate(-90 297 178)"
        >
          {copy.viniciusDeMoraes}
        </text>
        <text
          x="408"
          y="324"
          fill="#DFC38D"
          fontWeight="600"
          transform="rotate(-90 408 324)"
        >
          {copy.farmeDeAmoedo}
        </text>
        <text
          x="532"
          y="255"
          fontSize="7.3"
          fill={isDaytime ? '#D7D1C5' : '#9C9689'}
          transform="rotate(-90 532 255)"
        >
          {copy.teixeiraDeMelo}
        </text>
        <text
          x="635"
          y="185"
          fontSize="7.1"
          letterSpacing="0.11em"
          fill={isDaytime ? '#D7D1C5' : '#9C9689'}
          transform="rotate(-90 635 185)"
        >
          {copy.jangadeiros}
        </text>
        <text
          x="603"
          y="324"
          fontSize="7.2"
          letterSpacing="0.11em"
          fill={isDaytime ? '#D7D1C5' : '#9C9689'}
          transform="rotate(-41 603 324)"
        >
          {copy.gomesCarneiro}
        </text>
      </g>

      <g textAnchor="middle" fontFamily="Inter Tight, sans-serif" letterSpacing="0.09em">
        <text x="119" y="139" fill="#D5ECE1" fontSize="7.8" fontWeight="600">
          {copy.squareNsp}
        </text>
        <text x="119" y="152" fill="#9AC2B0" fontSize="6.8">
          {copy.metroLine4}
        </text>
        <text x="119" y="166" fill="#DFC38D" fontSize="7.2" fontWeight="600">
          {metroCompactLabel}
        </text>

        <text x="586" y="220" fill="#D5ECE1" fontSize="7.4" fontWeight="600">
          {copy.squareGo}
        </text>
        <text x="586" y="233" fill="#9AC2B0" fontSize="6.6">
          {copy.metroLines14}
        </text>
        <text x="586" y="247" fill="#DFC38D" fontSize="7" fontWeight="600">
          {metroCompactLabel}
        </text>

        <text
          x="320"
          y="404"
          fill={isDaytime ? '#D6EFE6' : '#9BB8AC'}
          fillOpacity={isDaytime ? 0.92 : 0.82}
          fontSize="9"
          letterSpacing="0.24em"
        >
          {`${tempPrefix}${copy.beach}`}
        </text>
      </g>

      <g
        fontSize="7.5"
        letterSpacing="0.16em"
        fill={isDaytime ? '#C8C1B4' : '#8F8A7E'}
        fontFamily="Inter Tight, sans-serif"
      >
        <text x="646" y="24" textAnchor="end">
          {copy.northLagoon}
        </text>
      </g>
    </g>
  );
});