'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "no-skatt-netto",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NO",
    "jurisdiction": "NO-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Skatteetaten",
    "officialUrl": "https://www.skatteetaten.no/satser/",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Oslo",
    "sources": [
      "Regjeringen.no — Skattesatser 2026 (Personfradrag 114 540, Minstefradrag 46% maks 95 700, Trygdeavgift lønn 7,6%, Trinnskatt 226 100 / 318 300 / 725 050 / 980 100 / 1 467 200)",
      "Skatteetaten — Skattesatser 2025–2026 (Alminnelig inntekt 22% / 18,5% Tiltakssonen, Trygdeavgift 7,7% / 7,6% with 99 650 NOK lower limit & 25% phase-in, Trinnskatt 1–5)"
    ],
    "exclusions": [
      "Does not model Formuesskatt (wealth tax), Skjermingsfradrag (shareholder shield), or employer AGA contributions"
    ],
    "assumptions": [
      "Ordinary wage income (personinntekt lønn) in Klasse 1 with integer øre (1 NOK = 100 øre) precision and HALF_UP rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "no-skatt-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "no2025"
    },
    {
      "id": "no-skatt-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "no2026"
    }
  ],
  "format": {
    "currency": "NOK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualGrossSalaryNok",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "650000",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraDeductionNok",
      "type": "money",
      "min": "0",
      "max": "10000000000",
      "default": "0",
      "allowGrouping": true,
      "allowSpaceGrouping": true,
      "privacy": "private",
      "required": false,
      "emptyValue": "0"
    },
    {
      "id": "finnmark",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": false
    }
  ],
  "presets": [
    {
      "id": "nok-450k",
      "kind": "synthetic",
      "values": {
        "annualGrossSalaryNok": "450000",
        "extraDeductionNok": "0",
        "finnmark": false
      }
    },
    {
      "id": "nok-600k",
      "kind": "synthetic",
      "values": {
        "annualGrossSalaryNok": "600000",
        "extraDeductionNok": "0",
        "finnmark": false
      }
    },
    {
      "id": "nok-650k-default",
      "kind": "synthetic",
      "values": {
        "annualGrossSalaryNok": "650000",
        "extraDeductionNok": "0",
        "finnmark": false
      }
    },
    {
      "id": "nok-1000k",
      "kind": "synthetic",
      "values": {
        "annualGrossSalaryNok": "1000000",
        "extraDeductionNok": "0",
        "finnmark": false
      }
    },
    {
      "id": "nok-1500k",
      "kind": "synthetic",
      "values": {
        "annualGrossSalaryNok": "1500000",
        "extraDeductionNok": "0",
        "finnmark": false
      }
    }
  ],
  "params": {
    "no2025": {
      "maxGrossOre": "10000000000",
      "alminneligBps": "220",
      "tiltakAlminneligBps": "185",
      "trygdeavgiftBps": "77",
      "trygdLowerOre": "9965000",
      "trygdPhaseInPct": "25",
      "minstefradragPct": "46",
      "minstefradragKeepPct": "54",
      "minstefradragCapOre": "9200000",
      "personfradragOre": "10855000",
      "finnmarkFradragOre": "3000000",
      "trinnskattTiers": [
        {
          "upTo": "217400",
          "rateNum": "0"
        },
        {
          "upTo": "306050",
          "rateNum": "17"
        },
        {
          "upTo": "697150",
          "rateNum": "40"
        },
        {
          "upTo": "942400",
          "rateNum": "137"
        },
        {
          "upTo": "1410750",
          "rateNum": "167"
        },
        {
          "upTo": null,
          "rateNum": "177"
        }
      ]
    },
    "no2026": {
      "maxGrossOre": "10000000000",
      "alminneligBps": "220",
      "tiltakAlminneligBps": "185",
      "trygdeavgiftBps": "76",
      "trygdLowerOre": "9965000",
      "trygdPhaseInPct": "25",
      "minstefradragPct": "46",
      "minstefradragKeepPct": "54",
      "minstefradragCapOre": "9570000",
      "personfradragOre": "11454000",
      "finnmarkFradragOre": "4500000",
      "trinnskattTiers": [
        {
          "upTo": "226100",
          "rateNum": "0"
        },
        {
          "upTo": "318300",
          "rateNum": "17"
        },
        {
          "upTo": "725050",
          "rateNum": "40"
        },
        {
          "upTo": "980100",
          "rateNum": "137"
        },
        {
          "upTo": "1467200",
          "rateNum": "168"
        },
        {
          "upTo": null,
          "rateNum": "178"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "grossOre",
      "op": "round.clamp",
      "args": [
        "$in.annualGrossSalaryNok"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossOre",
      "errorField": "annualGrossSalaryNok"
    },
    {
      "id": "extraDeductionOre",
      "op": "round.clamp",
      "args": [
        "$in.extraDeductionNok"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossOre",
      "errorField": "extraDeductionNok"
    },
    {
      "id": "minsteRawOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossOre",
        "$p.minstefradragPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "minsteCappedOre",
      "op": "math.min",
      "args": [
        "$p.minstefradragCapOre",
        "$n.minsteRawOre"
      ]
    },
    {
      "id": "minstefradragOre",
      "op": "math.min",
      "args": [
        "$n.grossOre",
        "$n.minsteCappedOre"
      ]
    },
    {
      "id": "finnmarkFradragOre",
      "op": "logic.if",
      "args": [
        "$in.finnmark",
        "$p.finnmarkFradragOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "personfradragOre",
      "op": "const",
      "value": "$p.personfradragOre"
    },
    {
      "id": "afterMinsteOre",
      "op": "math.sub",
      "args": [
        "$n.grossOre",
        "$n.minstefradragOre"
      ]
    },
    {
      "id": "afterExtraOre",
      "op": "math.sub",
      "args": [
        "$n.afterMinsteOre",
        "$n.extraDeductionOre"
      ]
    },
    {
      "id": "afterFinnmarkOre",
      "op": "math.sub",
      "args": [
        "$n.afterExtraOre",
        "$n.finnmarkFradragOre"
      ]
    },
    {
      "id": "alminneligBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.afterFinnmarkOre"
      ]
    },
    {
      "id": "afterPersonOre",
      "op": "math.sub",
      "args": [
        "$n.alminneligBaseOre",
        "$n.personfradragOre"
      ]
    },
    {
      "id": "taxableAlminneligOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.afterPersonOre"
      ]
    },
    {
      "id": "alminneligBps",
      "op": "logic.if",
      "args": [
        "$in.finnmark",
        "$p.tiltakAlminneligBps",
        "$p.alminneligBps"
      ]
    },
    {
      "id": "alminneligTaxOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableAlminneligOre",
        "$n.alminneligBps",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trygdLowerOre",
      "op": "const",
      "value": "$p.trygdLowerOre"
    },
    {
      "id": "trygdeavgiftBps",
      "op": "const",
      "value": "$p.trygdeavgiftBps"
    },
    {
      "id": "aboveTrygdLower",
      "op": "logic.gt",
      "args": [
        "$n.grossOre",
        "$p.trygdLowerOre"
      ]
    },
    {
      "id": "trygdExcessOre",
      "op": "math.sub",
      "args": [
        "$n.grossOre",
        "$p.trygdLowerOre"
      ]
    },
    {
      "id": "trygdExcessPosOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.trygdExcessOre"
      ]
    },
    {
      "id": "fullTrygdOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.grossOre",
        "$p.trygdeavgiftBps",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "phaseInTrygdOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.trygdExcessPosOre",
        "$p.trygdPhaseInPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "phaseInIsSmaller",
      "op": "logic.lt",
      "args": [
        "$n.phaseInTrygdOre",
        "$n.fullTrygdOre"
      ]
    },
    {
      "id": "trygdPhaseInApplied",
      "op": "logic.and",
      "args": [
        "$n.aboveTrygdLower",
        "$n.phaseInIsSmaller"
      ]
    },
    {
      "id": "trygdActiveOre",
      "op": "logic.if",
      "args": [
        "$n.phaseInIsSmaller",
        "$n.phaseInTrygdOre",
        "$n.fullTrygdOre"
      ]
    },
    {
      "id": "trygdeavgiftOre",
      "op": "logic.if",
      "args": [
        "$n.aboveTrygdLower",
        "$n.trygdActiveOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "trinnskatt",
      "op": "tier.progressive",
      "args": [
        "$n.grossOre",
        "$p.trinnskattTiers"
      ],
      "thresholdScale": {
        "int": "100"
      },
      "rateDenominator": 1000,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "taxSub1Ore",
      "op": "math.add",
      "args": [
        "$n.alminneligTaxOre",
        "$n.trygdeavgiftOre"
      ]
    },
    {
      "id": "rawTotalTaxOre",
      "op": "math.add",
      "args": [
        "$n.taxSub1Ore",
        "$n.trinnskatt"
      ]
    },
    {
      "id": "totalTaxOre",
      "op": "math.min",
      "args": [
        "$n.grossOre",
        "$n.rawTotalTaxOre"
      ]
    },
    {
      "id": "netOre",
      "op": "math.sub",
      "args": [
        "$n.grossOre",
        "$n.totalTaxOre"
      ]
    },
    {
      "id": "grossIsPositive",
      "op": "logic.gt",
      "args": [
        "$n.grossOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effectiveTaxBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.grossIsPositive",
        "$n.totalTaxOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effectiveDenomSafe",
      "op": "logic.if",
      "args": [
        "$n.grossIsPositive",
        "$n.grossOre",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effectiveTaxBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveTaxBpsRaw",
        {
          "int": "10000"
        },
        "$n.effectiveDenomSafe"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trygdFullRate100",
      "op": "math.mul",
      "args": [
        "$p.trygdeavgiftBps",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "trygdMarginalActive100",
      "op": "logic.if",
      "args": [
        "$n.trygdPhaseInApplied",
        {
          "int": "2500"
        },
        "$n.trygdFullRate100"
      ]
    },
    {
      "id": "trygdMarginal100",
      "op": "logic.if",
      "args": [
        "$n.aboveTrygdLower",
        "$n.trygdMarginalActive100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasTaxableAlminnelig",
      "op": "logic.gt",
      "args": [
        "$n.taxableAlminneligOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "minsteAtCap",
      "op": "logic.gte",
      "args": [
        "$n.minstefradragOre",
        "$p.minstefradragCapOre"
      ]
    },
    {
      "id": "almRate100Full",
      "op": "math.mul",
      "args": [
        "$n.alminneligBps",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "almRate100Reduced",
      "op": "math.mulDivRound",
      "args": [
        "$n.almRate100Full",
        "$p.minstefradragKeepPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "almMarginalWhenTaxable100",
      "op": "logic.if",
      "args": [
        "$n.minsteAtCap",
        "$n.almRate100Full",
        "$n.almRate100Reduced"
      ]
    },
    {
      "id": "almMarginal100",
      "op": "logic.if",
      "args": [
        "$n.hasTaxableAlminnelig",
        "$n.almMarginalWhenTaxable100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "trinnMarginal100",
      "op": "math.mul",
      "args": [
        "$n.trinnskatt.marginalRateNum",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "marginalSub1",
      "op": "math.add",
      "args": [
        "$n.trygdMarginal100",
        "$n.almMarginal100"
      ]
    },
    {
      "id": "marginalRaw100",
      "op": "math.add",
      "args": [
        "$n.marginalSub1",
        "$n.trinnMarginal100"
      ]
    },
    {
      "id": "marginalTaxBps",
      "op": "logic.if",
      "args": [
        "$n.grossIsPositive",
        "$n.marginalRaw100",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "monthlyGrossOre",
      "op": "math.divRound",
      "args": [
        "$n.grossOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyNetOre",
      "op": "math.divRound",
      "args": [
        "$n.netOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "monthlyTaxOre",
      "op": "math.divRound",
      "args": [
        "$n.totalTaxOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regularMonthTax105Ore",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxOre",
        {
          "int": "10"
        },
        {
          "int": "105"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "regularMonthNet105Ore",
      "op": "math.sub",
      "args": [
        "$n.monthlyGrossOre",
        "$n.regularMonthTax105Ore"
      ]
    }
  ],
  "outputs": [
    {
      "id": "grossOre",
      "ref": "$n.grossOre",
      "type": "money"
    },
    {
      "id": "netOre",
      "ref": "$n.netOre",
      "type": "money"
    },
    {
      "id": "totalTaxOre",
      "ref": "$n.totalTaxOre",
      "type": "money"
    },
    {
      "id": "rawTotalTaxOre",
      "ref": "$n.rawTotalTaxOre",
      "type": "money"
    },
    {
      "id": "alminneligTaxOre",
      "ref": "$n.alminneligTaxOre",
      "type": "money"
    },
    {
      "id": "trygdeavgiftOre",
      "ref": "$n.trygdeavgiftOre",
      "type": "money"
    },
    {
      "id": "trinnskattOre",
      "ref": "$n.trinnskatt",
      "type": "money"
    },
    {
      "id": "minstefradragOre",
      "ref": "$n.minstefradragOre",
      "type": "money"
    },
    {
      "id": "personfradragOre",
      "ref": "$n.personfradragOre",
      "type": "money"
    },
    {
      "id": "finnmarkFradragOre",
      "ref": "$n.finnmarkFradragOre",
      "type": "money"
    },
    {
      "id": "extraDeductionOre",
      "ref": "$n.extraDeductionOre",
      "type": "money"
    },
    {
      "id": "alminneligBaseOre",
      "ref": "$n.alminneligBaseOre",
      "type": "money"
    },
    {
      "id": "taxableAlminneligOre",
      "ref": "$n.taxableAlminneligOre",
      "type": "money"
    },
    {
      "id": "alminneligRateBps",
      "ref": "$n.alminneligBps",
      "type": "integer",
      "unit": "bps/10"
    },
    {
      "id": "trygdeavgiftRateBps",
      "ref": "$n.trygdeavgiftBps",
      "type": "integer",
      "unit": "bps/10"
    },
    {
      "id": "trygdLowerOre",
      "ref": "$n.trygdLowerOre",
      "type": "money"
    },
    {
      "id": "trygdPhaseInApplied",
      "ref": "$n.trygdPhaseInApplied",
      "type": "boolean"
    },
    {
      "id": "effectiveTaxBps",
      "ref": "$n.effectiveTaxBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "marginalTaxBps",
      "ref": "$n.marginalTaxBps",
      "type": "integer",
      "unit": "bps"
    },
    {
      "id": "monthlyGrossOre",
      "ref": "$n.monthlyGrossOre",
      "type": "money"
    },
    {
      "id": "monthlyNetOre",
      "ref": "$n.monthlyNetOre",
      "type": "money"
    },
    {
      "id": "monthlyTaxOre",
      "ref": "$n.monthlyTaxOre",
      "type": "money"
    },
    {
      "id": "regularMonthTax105Ore",
      "ref": "$n.regularMonthTax105Ore",
      "type": "money"
    },
    {
      "id": "regularMonthNet105Ore",
      "ref": "$n.regularMonthNet105Ore",
      "type": "money"
    },
    {
      "id": "trinnskattBreakdown",
      "ref": "$n.trinnskatt.breakdown",
      "type": "breakdown"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netOre",
          "totalTaxOre",
          "effectiveTaxBps",
          "marginalTaxBps"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "inputs",
      "breakdown"
    ]
  },
  "privacy": {
    "storage": "none",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NO-2026-ZERO",
      "NO-2026-FRIKORT-99650",
      "NO-2026-PHASEIN-110000",
      "NO-2026-GROSS-300000",
      "NO-2026-GROSS-600000",
      "NO-2026-GROSS-1000000",
      "NO-2026-GROSS-1600000",
      "NO-2026-FINNMARK-650000",
      "NO-2025-GROSS-650000",
      "NO-2025-GROSS-1500000"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
