import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

const PickerQuestions = [
  {
    type: "line",
    title: "Number of tourists visiting a particular island (2010 - 2017)",
    unit: "In Millions",
    labels: ["2010", "2011", "2013", "2015", "2017"],
    datasets: [{ label: "Hotel Guests", data: [1.0, 1.2, 0.9, 1.5, 2.1] }],
    statement: "The number of tourists staying in hotels experienced a continuous rise throughout the period.",
    isTrue: false,
    trapType: "Trend Trap",
    explanation: "Incorrect. The number of guests experienced a decline from 1.2 to 0.9 million between 2011 and 2013, so the word 'continuous' cannot be used.",
    vocab: ["experienced a continuous rise", "throughout the period"]
  },
  {
    type: "line",
    title: "CO2 emissions per person in the UK (1967 - 2007)",
    unit: "Metric Tonnes",
    labels: ["1967", "1977", "1987", "1997", "2007"],
    datasets: [{ label: "UK Emissions", data: [11.0, 10.5, 10.0, 9.2, 8.5] }],
    statement: "The average amount of CO2 produced per capita in the UK decreased steadily over the 40-year period.",
    isTrue: true,
    trapType: "Key Feature",
    explanation: "Correct. The figures declined continuously across every milestone from 11.0 down to 8.5, making the phrase 'decreased steadily' completely accurate.",
    vocab: ["per capita", "decreased steadily", "over the 40-year period"]
  },
  {
    type: "line",
    title: "Gold sales in Dubai in 2002",
    unit: "Millions of Dirhams",
    labels: ["Jan", "Mar", "Jun", "Sep", "Dec"],
    datasets: [{ label: "Sales Value", data: [40, 110, 60, 20, 40] }],
    statement: "Dubai gold sales reached a peak in June before falling back sharply.",
    isTrue: false,
    trapType: "Peak Trap",
    explanation: "Incorrect. The highest point (peak) was reached in March (110 million Dirhams), whereas by June, the figure was already on a downward trend at just 60 million.",
    vocab: ["reached a peak", "falling back sharply"]
  },
  {
    type: "line",
    title: "Car ownership in Great Britain (1975 - 2005)",
    unit: "Percentage (%)",
    labels: ["1975", "1985", "1995", "2005"],
    datasets: [{ label: "Two or more cars", data: [8, 12, 21, 28] }],
    statement: "The percentage of British households with at least two cars more than tripled over the given period.",
    isTrue: true,
    trapType: "Math Trap",
    explanation: "Correct. In 1975, the rate was 8%, and in 2005, it rose to 28%. Since 28 is more than three times 8 (8 x 3 = 24), using 'more than tripled' is accurate.",
    vocab: ["households", "more than tripled", "given period"]
  },
  {
    type: "line",
    title: "Daily consumption of various spreads in the UK (1981 - 2007)",
    unit: "Grams per person",
    labels: ["1981", "1991", "2001", "2007"],
    datasets: [{ label: "Margarine", data: [90, 100, 40, 20] }],
    statement: "The consumption of margarine saw a significant rise from 1991 to 2007.",
    isTrue: false,
    trapType: "Trend Reversal",
    explanation: "Incorrect. From 1991 to 2007, margarine consumption dropped sharply from 100g down to 20g, rather than increasing.",
    vocab: ["daily consumption", "saw a significant rise"]
  },
  {
    type: "line",
    title: "Unemployment rates in the US and Japan (1993 - 1999)",
    unit: "Percentage (%)",
    labels: ["1993", "1995", "1997", "1999"],
    datasets: [
      { label: "US", data: [7.0, 5.5, 4.8, 4.2] },
      { label: "Japan", data: [2.5, 3.2, 4.0, 4.7] }
    ],
    statement: "The unemployment rate in the US remained higher than that of Japan throughout the entire period.",
    isTrue: false,
    trapType: "Intersection Trap",
    explanation: "Incorrect. During the initial period (1993-1997), the unemployment rate in the US was higher than in Japan, but by 1999, Japan (4.7%) had surpassed the US (4.2%).",
    vocab: ["unemployment rates", "throughout the entire period"]
  },
  {
    type: "line",
    title: "Electricity demand in England during winter time",
    unit: "Gigawatts",
    labels: ["00:00", "06:00", "12:00", "18:00", "23:00"],
    datasets: [{ label: "Winter Demand", data: [30, 35, 42, 50, 35] }],
    statement: "Electricity demand peaked at 18:00 before experiencing a marginal drop towards the end of the day.",
    isTrue: false,
    trapType: "Degree Adverb Trap",
    explanation: "Incorrect. From 18:00 to 23:00, the figure plunged steeply from 50 to 35 Gigawatts, so the word 'marginal' (slight/insignificant) cannot be used.",
    vocab: ["peaked at", "marginal drop", "towards the end of the day"]
  },
  {
    type: "line",
    title: "Birth rates in China and the USA (1920 - 2000)",
    unit: "Per Thousands",
    labels: ["1920", "1940", "1960", "1980", "2000"],
    datasets: [{ label: "China", data: [11, 12, 10, 11, 11] }],
    statement: "The birth rate in China remained relatively stable over the 80-year timeframe.",
    isTrue: true,
    trapType: "Key Feature",
    explanation: "Correct. China's birth rate fluctuated very slightly within the range of 10 to 12 per thousand, matching the description 'remained relatively stable'.",
    vocab: ["birth rates", "remained relatively stable", "timeframe"]
  },
  {
    type: "line",
    title: "Subscribers to broadband internet (2000 - 2010)",
    unit: "In Millions",
    labels: ["2000", "2003", "2006", "2010"],
    datasets: [{ label: "Subscribers", data: [5, 15, 60, 180] }],
    statement: "The number of internet users with broadband connections grew exponentially from 2000 onwards.",
    isTrue: true,
    trapType: "Advanced Lexical",
    explanation: "Correct. The figures surged multiplicatively (5 -> 15 -> 60 -> 180), making 'grew exponentially' a very fitting term to describe this trend.",
    vocab: ["broadband internet", "grew exponentially", "from... onwards"]
  },
  {
    type: "line",
    title: "Train passengers numbers in a small city (2015 - 2025)",
    unit: "In Thousands",
    labels: ["2015", "2018", "2021", "2025"],
    datasets: [{ label: "Passengers", data: [40, 42, 39, 41] }],
    statement: "The number of people travelling by train fluctuated slightly over the decade.",
    isTrue: true,
    trapType: "Key Feature",
    explanation: "Correct. The figures alternated between rising and falling continuously within a very narrow range (around 40 thousand), so describing it as 'fluctuated slightly' is accurate.",
    vocab: ["travelling by train", "fluctuated slightly", "over the decade"]
  },
  {
    type: "bar",
    title: "Leisure hours per week by employment status",
    unit: "Hours per week",
    labels: ["Unemployed", "Retired", "Full-time employed"],
    datasets: [{ label: "Free Time", data: [80, 78, 45] }],
    statement: "Full-time employed people enjoy nearly double the amount of free time compared to unemployed people.",
    isTrue: false,
    trapType: "Comparison Error",
    explanation: "Completely incorrect. Unemployed people (80 hours) have nearly double the free time of full-time workers (45 hours); the statement reverses the comparison.",
    vocab: ["leisure hours", "employment status", "compared to"]
  },
  {
    type: "bar",
    title: "Most popular school subjects in Germany (2021)",
    unit: "Number of students",
    labels: ["Maths", "Science", "History", "English"],
    datasets: [{ label: "Students", data: [450, 430, 200, 520] }],
    statement: "English was the most preferred subject among students in Germany in 2021.",
    isTrue: true,
    trapType: "Key Feature",
    explanation: "Correct. The bar for English is the highest on the chart at 520 students, corresponding to the rank 'most preferred'.",
    vocab: ["most preferred subject", "among students"]
  },
  {
    type: "bar",
    title: "Rice exports from Top 3 countries in 2018",
    unit: "Millions of Tonnes",
    labels: ["Country A", "Country B", "Country C"],
    datasets: [{ label: "Export Vol.", data: [12, 11.5, 5] }],
    statement: "Rice exports from Country A were significantly higher than those from Country B.",
    isTrue: false,
    trapType: "Margin Trap",
    explanation: "Incorrect. The gap between Country A (12) and Country B (11.5) is extremely small (only 0.5 million tonnes), so using 'significantly higher' is incorrect.",
    vocab: ["rice exports", "significantly higher than"]
  },
  {
    type: "bar",
    title: "Meat consumption in South Korea (1980 vs 2000)",
    unit: "Kilograms per capita",
    labels: ["Beef", "Pork", "Poultry"],
    datasets: [
      { label: "1980", data: [5, 8, 4] },
      { label: "2000", data: [15, 24, 12] }
    ],
    statement: "The consumption of all three types of meat tripled over the 20-year period.",
    isTrue: true,
    trapType: "Grouped Feature",
    explanation: "Correct. Comparing each type of meat between 1980 and 2000: Beef (5 -> 15), Pork (8 -> 24), Poultry (4 -> 12). All of them increased by exactly three times (tripled).",
    vocab: ["meat consumption", "all three types", "tripled"]
  },
  {
    type: "bar",
    title: "Workforce distribution in Australia by sector (2015)",
    unit: "Percentage (%)",
    labels: ["Agriculture", "Manufacturing", "Services"],
    datasets: [{ label: "Employees", data: [4, 16, 80] }],
    statement: "The vast majority of Australian employees worked in the services industry in 2015.",
    isTrue: true,
    trapType: "Academic Reporting",
    explanation: "Correct. The services sector accounted for 80% of the workforce, a proportion that fully justifies the generalizing phrase 'the vast majority'.",
    vocab: ["workforce distribution", "the vast majority of", "services industry"]
  },
  {
    type: "bar",
    title: "Production of mobile phones by two factories (Q1 2023)",
    unit: "Units",
    labels: ["Jan", "Feb", "Mar"],
    datasets: [
      { label: "Factory X", data: [1000, 1200, 1500] },
      { label: "Factory Y", data: [2000, 1800, 1600] }
    ],
    statement: "While Factory X saw an upward trend in production, Factory Y experienced an opposite pattern.",
    isTrue: true,
    trapType: "Contrast Structure",
    explanation: "Correct. Factory X increased gradually (1000 -> 1500) while Factory Y trended downward (2000 -> 1600). These are two opposite patterns.",
    vocab: ["upward trend", "experienced an opposite pattern"]
  },
  {
    type: "bar",
    title: "Household spending on food and housing in 2000",
    unit: "Percentage of income (%)",
    labels: ["Food", "Housing", "Entertainment"],
    datasets: [{ label: "UK Households", data: [25, 30, 15] }],
    statement: "UK households spent a total of 70% of their income on food and housing combined.",
    isTrue: false,
    trapType: "Summation Trap",
    explanation: "Calculation error. Spending on Food (25%) and Housing (30%) combined only equals 55% of total household income, not 70%.",
    vocab: ["household spending", "income", "combined"]
  },
  {
    type: "bar",
    title: "Number of students studying abroad by country (2022)",
    unit: "In Hundreds",
    labels: ["Vietnam", "Thailand", "Malaysia"],
    datasets: [{ label: "Students", data: [120, 40, 30] }],
    statement: "In 2022, there were 12,000 Vietnamese students studying abroad.",
    isTrue: true,
    trapType: "Unit Calculation",
    explanation: "Correct. The unit axis is 'In Hundreds'. The figure recorded for Vietnam is 120. The correct calculation is: 120 x 100 = 12,000 students.",
    vocab: ["studying abroad", "Vietnamese students"]
  },
  {
    type: "bar",
    title: "Public transport usage in a European city (2010 vs 2020)",
    unit: "Millions of commuters",
    labels: ["Bus", "Metro", "Tram"],
    datasets: [
      { label: "2010", data: [15, 20, 5] },
      { label: "2020", data: [12, 35, 8] }
    ],
    statement: "The bus remained the most popular mode of transport in both years.",
    isTrue: false,
    trapType: "Ranking Trap",
    explanation: "Incorrect. In 2010, buses (15) ranked behind the Metro (20). By 2020, the Metro pulled even further ahead of buses (35 compared to 12). The Metro was the leading mode of transport in both years.",
    vocab: ["public transport usage", "most popular mode of transport"]
  },
  {
    type: "pie",
    title: "Water usage in an Asian country by purpose",
    unit: "Percentage (%)",
    labels: ["Agricultural", "Industrial", "Domestic"],
    datasets: [{ label: "Water usage", data: [75, 15, 10] }],
    statement: "The highest volume of water was consumed for domestic purposes.",
    isTrue: false,
    trapType: "Min/Max Trap",
    explanation: "Completely incorrect. Water used for domestic purposes was the lowest (10%), whereas water used for agriculture was the highest (75%).",
    vocab: ["highest volume", "domestic purposes"]
  },
  {
    type: "pie",
    title: "Market share of smartphone brands in a country (2022)",
    unit: "Percentage (%)",
    labels: ["Brand A", "Brand B", "Brand C", "Others"],
    datasets: [{ label: "Market Share", data: [40, 35, 15, 10] }],
    statement: "Brand A and Brand B together dominated three-quarters of the total smartphone market.",
    isTrue: true,
    trapType: "Fractional Phrase",
    explanation: "Correct. The combined market share of Brand A (40%) and Brand B (35%) equals 75%. In English, 75% corresponds to the fraction 'three-quarters'.",
    vocab: ["market share", "together dominated", "three-quarters"]
  },
  {
    type: "pie",
    title: "Holiday destinations chosen by citizens of country X",
    unit: "Percentage (%)",
    labels: ["Domestic", "Europe", "Asia", "America"],
    datasets: [{ label: "Destinations", data: [60, 20, 15, 5] }],
    statement: "More than half of the travelers from country X preferred traveling within their own country.",
    isTrue: true,
    trapType: "Proportion Vocabulary",
    explanation: "Correct. Domestic travel accounted for 60%, which is greater than the halfway mark (50%), completely matching the phrase 'More than half'.",
    vocab: ["holiday destinations", "more than half of", "within their own country"]
  },
  {
    type: "pie",
    title: "Proportion of budget spent on defense by country Y (2019)",
    unit: "Percentage (%)",
    labels: ["Defense", "Education", "Healthcare", "Infrastructure"],
    datasets: [{ label: "Budget", data: [12, 38, 30, 20] }],
    statement: "The smallest proportion of the national budget was allocated to military defense.",
    isTrue: true,
    trapType: "Key Feature",
    explanation: "Correct. Defense accounted for only 12% of the total budget, making it the smallest share among all recorded expenditure categories.",
    vocab: ["smallest proportion", "national budget", "allocated to"]
  },
  {
  type: "pie",
  title: "Books borrowed from a community library by genre",
  unit: "Percentage (%)",
  labels: ["Fiction", "Biography", "History", "Children"],
  datasets: [{ label: "Genres", data: [42, 18, 15, 25] }],
  statement: "Biographies were exactly twice as popular as history books in the library.",
  isTrue: false,
  trapType: "Multiplier Trap",
  explanation: "Incorrect. Biographies accounted for 18%, while history books accounted for 15%. 18 is not double (twice) 15.",
  vocab: ["borrowed from", "community library", "twice as popular as"]
  },
  {
  type: "pie",
  title: "Online sales channels for a clothing brand",
  unit: "Percentage (%)",
  labels: ["Website", "Mobile App", "Social Media"],
  datasets: [{ label: "Sales", data: [50, 33, 17] }],
  statement: "One-third of online purchases were made via the mobile application.",
  isTrue: true,
  trapType: "Fractional Phrase",
  explanation: "Correct. Sales via the Mobile App accounted for 33%, which is approximately one-third (33.33%), so using the phrase 'One-third' is completely accurate.",
  vocab: ["online sales channels", "one-third of", "via mobile application"]
  },
  {
  type: "pie",
  title: "Main reasons for moving to a specific city",
  unit: "Percentage (%)",
  labels: ["Employment", "Education", "Family", "Weather"],
  datasets: [{ label: "Reasons", data: [68, 12, 15, 5] }],
  statement: "Finding a job was the primary factor driving people to relocate to this city.",
  isTrue: true,
  trapType: "Synonym Trap",
  explanation: "Correct. Employment held an overwhelming share of 68%, corresponding to the concept of 'the primary factor' (the main/leading reason).",
  vocab: ["primary factor", "driving people to relocate"]
  },
  {
  type: "pie",
  title: "Household waste composition in New York (2020)",
  unit: "Percentage (%)",
  labels: ["Food Waste", "Paper", "Plastic", "Glass"],
  datasets: [{ label: "Waste", data: [40, 25, 25, 10] }],
  statement: "Plastic items constituted the vast majority of total household waste produced.",
  isTrue: false,
  trapType: "Extreme Wording Trap",
  explanation: "Incorrect. Plastic waste only accounted for 25%, so 'the vast majority' (an overwhelming majority) cannot be used to describe this figure.",
  vocab: ["waste composition", "constituted", "the vast majority of"]
  },
  {
  type: "pie",
  title: "Land use distribution in a particular country",
  unit: "Percentage (%)",
  labels: ["Forest", "Agricultural", "Urban Area", "Desert"],
  datasets: [{ label: "Land", data: [35, 45, 15, 5] }],
  statement: "Urban areas made up less than one-fifth of the country's total land area.",
  isTrue: true,
  trapType: "Fractional Phrase",
  explanation: "Correct. Urban areas accounted for 15%. The fraction 'one-fifth' equals 20%. Therefore, since 15% is smaller than 20%, the statement 'less than one-fifth' is completely accurate.",
  vocab: ["land use distribution", "made up", "less than one-fifth"]
  }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "questions"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of PickerQuestions) {
      await addDoc(collection(db, "questions"), q);
    }
    console.log("Successfully seeded Picker Game questions to Firestore!");
  } catch (error) {
    console.error("Error seeding Picker Game questions:", error);
  }
};
