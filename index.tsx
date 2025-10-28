/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Type } from '@google/genai';

// --- CONFIGURATION & DATA ---

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const QUIZ_DURATION_SECONDS = 30 * 60; // 30 minutes

const placementDataCSV = `sl_no,gender,ssc_p,ssc_b,hsc_p,hsc_b,hsc_s,degree_p,degree_t,workex,etest_p,specialisation,mba_p,status,salary
1,M,67.00,Others,91.00,Others,Commerce,58.00,Sci&Tech,No,55,Mkt&HR,58.8,Placed,270000
2,M,79.33,Central,78.33,Others,Science,77.48,Sci&Tech,Yes,86.5,Mkt&Fin,66.28,Placed,200000
3,M,65.00,Central,68.00,Central,Arts,64.00,Comm&Mgmt,No,75,Mkt&Fin,57.8,Placed,250000
4,M,56.00,Central,52.00,Central,Science,52.00,Sci&Tech,No,66,Mkt&HR,59.43,Not Placed,
5,M,85.80,Central,73.60,Central,Commerce,73.30,Comm&Mgmt,No,96.8,Mkt&Fin,55.5,Placed,425000
6,M,55.00,Others,49.80,Others,Science,67.25,Sci&Tech,Yes,55,Mkt&Fin,51.58,Not Placed,
7,F,46.00,Others,49.20,Others,Commerce,79.00,Comm&Mgmt,No,74.28,Mkt&Fin,53.29,Not Placed,
8,M,82.00,Central,64.00,Central,Science,66.00,Sci&Tech,Yes,67,Mkt&Fin,62.14,Placed,252000
9,M,73.00,Central,79.00,Central,Commerce,72.00,Comm&Mgmt,No,91.34,Mkt&Fin,61.29,Placed,231000
10,M,58.00,Central,70.00,Central,Commerce,61.00,Comm&Mgmt,No,54,Mkt&Fin,52.21,Not Placed,
11,M,58.00,Central,61.00,Central,Commerce,60.00,Comm&Mgmt,Yes,62,Mkt&HR,60.85,Placed,260000
12,M,69.60,Central,68.40,Central,Commerce,78.30,Comm&Mgmt,Yes,60,Mkt&Fin,63.7,Placed,250000
13,F,47.00,Central,55.00,Others,Science,65.00,Comm&Mgmt,No,62,Mkt&HR,65.04,Not Placed,
14,F,77.00,Central,87.00,Central,Commerce,59.00,Comm&Mgmt,No,68,Mkt&Fin,68.63,Placed,218000
15,M,62.00,Central,47.00,Central,Commerce,50.00,Comm&Mgmt,No,76,Mkt&HR,54.96,Not Placed,
16,F,65.00,Central,75.00,Central,Commerce,69.00,Comm&Mgmt,Yes,72,Mkt&Fin,64.66,Placed,200000
17,M,63.00,Central,66.20,Central,Commerce,65.60,Comm&Mgmt,Yes,60,Mkt&Fin,62.54,Placed,300000
18,F,55.00,Central,67.00,Central,Commerce,64.00,Comm&Mgmt,No,60,Mkt&Fin,67.28,Not Placed,
19,F,63.00,Central,66.00,Central,Commerce,64.00,Comm&Mgmt,No,68,Mkt&HR,64.08,Not Placed,
20,M,60.00,Others,67.00,Others,Arts,70.00,Comm&Mgmt,Yes,50.48,Mkt&Fin,77.89,Placed,236000
21,M,62.00,Others,65.00,Others,Commerce,66.00,Comm&Mgmt,No,50,Mkt&HR,56.7,Placed,265000
22,F,79.00,Others,76.00,Others,Commerce,85.00,Comm&Mgmt,No,95,Mkt&Fin,69.06,Placed,393000
23,F,69.80,Others,60.80,Others,Science,72.23,Sci&Tech,No,55.53,Mkt&HR,68.81,Placed,360000
24,F,77.40,Others,60.00,Others,Science,64.74,Sci&Tech,Yes,92,Mkt&Fin,63.62,Placed,300000
25,M,76.50,Others,97.70,Others,Science,78.86,Sci&Tech,No,97.4,Mkt&Fin,74.01,Placed,360000
26,F,52.58,Others,54.60,Central,Commerce,50.20,Comm&Mgmt,Yes,76,Mkt&Fin,65.33,Not Placed,
27,M,71.00,Others,79.00,Others,Commerce,66.00,Comm&Mgmt,Yes,94,Mkt&Fin,57.55,Placed,240000
28,M,63.00,Others,67.00,Others,Commerce,66.00,Comm&Mgmt,No,68,Mkt&HR,57.69,Placed,265000
29,M,76.76,Others,76.50,Others,Commerce,67.50,Comm&Mgmt,Yes,73.35,Mkt&Fin,64.15,Placed,350000
30,M,62.00,Central,67.00,Central,Commerce,58.00,Comm&Mgmt,No,77,Mkt&Fin,51.29,Not Placed,
31,F,64.00,Central,73.50,Central,Commerce,73.00,Comm&Mgmt,No,52,Mkt&HR,56.7,Placed,250000
32,F,67.00,Central,53.00,Central,Science,65.00,Sci&Tech,No,64,Mkt&HR,58.32,Not Placed,
33,F,61.00,Central,81.00,Central,Commerce,66.40,Comm&Mgmt,No,50.89,Mkt&HR,62.21,Placed,278000
34,F,87.00,Others,65.00,Others,Science,81.00,Comm&Mgmt,Yes,88,Mkt&Fin,72.78,Placed,260000
35,M,62.00,Others,51.00,Others,Science,52.00,Others,No,68.44,Mkt&HR,62.77,Not Placed,
36,F,69.00,Central,78.00,Central,Commerce,72.00,Comm&Mgmt,No,71,Mkt&HR,62.74,Placed,300000
37,M,51.00,Central,44.00,Central,Commerce,57.00,Comm&Mgmt,No,64,Mkt&Fin,51.45,Not Placed,
38,F,79.00,Central,76.00,Central,Science,65.60,Sci&Tech,No,58,Mkt&HR,55.47,Placed,320000
39,F,73.00,Others,58.00,Others,Science,66.00,Comm&Mgmt,No,53.7,Mkt&HR,56.86,Placed,240000
40,M,81.00,Others,68.00,Others,Science,64.00,Sci&Tech,No,93,Mkt&Fin,62.56,Placed,411000
41,F,78.00,Central,77.00,Others,Commerce,80.00,Comm&Mgmt,No,60,Mkt&Fin,66.72,Placed,287000
42,F,74.00,Others,63.16,Others,Commerce,65.00,Comm&Mgmt,Yes,65,Mkt&HR,69.76,Not Placed,
43,M,49.00,Others,39.00,Central,Science,65.00,Others,No,63,Mkt&Fin,51.21,Not Placed,
44,M,87.00,Others,87.00,Others,Commerce,68.00,Comm&Mgmt,No,95,Mkt&HR,62.9,Placed,300000
45,F,77.00,Others,73.00,Others,Commerce,81.00,Comm&Mgmt,Yes,89,Mkt&Fin,69.7,Placed,200000
46,F,76.00,Central,64.00,Central,Science,72.00,Sci&Tech,No,58,Mkt&HR,66.53,Not Placed,
47,F,70.89,Others,71.98,Others,Science,65.60,Comm&Mgmt,No,68,Mkt&HR,71.63,Not Placed,
48,M,63.00,Central,60.00,Central,Commerce,57.00,Comm&Mgmt,Yes,78,Mkt&Fin,54.55,Placed,204000
49,M,63.00,Others,62.00,Others,Commerce,68.00,Comm&Mgmt,No,64,Mkt&Fin,62.46,Placed,250000
50,F,50.00,Others,37.00,Others,Arts,52.00,Others,No,65,Mkt&HR,56.11,Not Placed,
51,F,75.20,Central,73.20,Central,Science,68.40,Comm&Mgmt,No,65,Mkt&HR,62.98,Placed,200000
52,M,54.40,Central,61.12,Central,Commerce,56.20,Comm&Mgmt,No,67,Mkt&HR,62.65,Not Placed,
53,F,40.89,Others,45.83,Others,Commerce,53.00,Comm&Mgmt,No,71.2,Mkt&HR,65.49,Not Placed,
54,M,80.00,Others,70.00,Others,Science,72.00,Sci&Tech,No,87,Mkt&HR,71.04,Placed,450000
55,F,74.00,Central,60.00,Others,Science,69.00,Comm&Mgmt,No,78,Mkt&HR,65.56,Placed,216000
56,M,60.40,Central,66.60,Others,Science,65.00,Comm&Mgmt,No,71,Mkt&HR,52.71,Placed,220000
57,M,63.00,Others,71.40,Others,Commerce,61.40,Comm&Mgmt,No,68,Mkt&Fin,66.88,Placed,240000
58,M,68.00,Central,76.00,Central,Commerce,74.00,Comm&Mgmt,No,80,Mkt&Fin,63.59,Placed,360000
59,M,74.00,Central,62.00,Others,Science,68.00,Comm&Mgmt,No,74,Mkt&Fin,57.99,Placed,268000
60,M,52.60,Central,65.58,Others,Science,72.11,Sci&Tech,No,57.6,Mkt&Fin,56.66,Placed,265000
61,M,74.00,Central,70.00,Central,Science,72.00,Comm&Mgmt,Yes,60,Mkt&Fin,57.24,Placed,260000
62,M,84.20,Central,73.40,Central,Commerce,66.89,Comm&Mgmt,No,61.6,Mkt&Fin,62.48,Placed,300000
63,F,86.50,Others,64.20,Others,Science,67.40,Sci&Tech,No,59,Mkt&Fin,59.69,Placed,240000
64,M,61.00,Others,70.00,Others,Commerce,64.00,Comm&Mgmt,No,68.5,Mkt&HR,59.5,Not Placed,
65,M,80.00,Others,73.00,Others,Commerce,75.00,Comm&Mgmt,No,61,Mkt&Fin,58.78,Placed,240000
66,M,54.00,Others,47.00,Others,Science,57.00,Comm&Mgmt,No,89.69,Mkt&HR,57.1,Not Placed,
67,M,83.00,Others,74.00,Others,Science,66.00,Comm&Mgmt,No,68.92,Mkt&HR,58.46,Placed,275000
68,M,80.92,Others,78.50,Others,Commerce,67.00,Comm&Mgmt,No,68.71,Mkt&Fin,60.99,Placed,275000
69,F,69.70,Central,47.00,Central,Commerce,72.70,Sci&Tech,No,79,Mkt&HR,59.24,Not Placed,
70,M,73.00,Central,73.00,Central,Science,66.00,Sci&Tech,Yes,70,Mkt&Fin,68.07,Placed,275000
71,M,82.00,Others,61.00,Others,Science,62.00,Sci&Tech,No,89,Mkt&Fin,65.45,Placed,360000
72,M,75.00,Others,70.29,Others,Commerce,71.00,Comm&Mgmt,No,95,Mkt&Fin,66.94,Placed,240000
73,M,84.86,Others,67.00,Others,Science,78.00,Comm&Mgmt,No,95.5,Mkt&Fin,68.53,Placed,240000
74,M,64.60,Central,83.83,Others,Commerce,71.72,Comm&Mgmt,No,86,Mkt&Fin,59.75,Placed,218000
75,M,56.60,Central,64.80,Central,Commerce,70.20,Comm&Mgmt,No,84.27,Mkt&Fin,67.2,Placed,336000
76,F,59.00,Central,62.00,Others,Commerce,77.50,Comm&Mgmt,No,74,Mkt&HR,67,Not Placed,
77,F,66.50,Others,70.40,Central,Arts,71.93,Comm&Mgmt,No,61,Mkt&Fin,64.27,Placed,230000
78,M,64.00,Others,80.00,Others,Science,65.00,Sci&Tech,Yes,69,Mkt&Fin,57.65,Placed,500000
79,M,84.00,Others,90.90,Others,Science,64.50,Sci&Tech,No,86.04,Mkt&Fin,59.42,Placed,270000
80,F,69.00,Central,62.00,Central,Science,66.00,Sci&Tech,No,75,Mkt&HR,67.99,Not Placed,
81,F,69.00,Others,62.00,Others,Commerce,69.00,Comm&Mgmt,Yes,67,Mkt&HR,62.35,Placed,240000
82,M,81.70,Others,63.00,Others,Science,67.00,Comm&Mgmt,Yes,86,Mkt&Fin,70.2,Placed,300000
83,M,63.00,Central,67.00,Central,Commerce,74.00,Comm&Mgmt,No,82,Mkt&Fin,60.44,Not Placed,
84,M,84.00,Others,79.00,Others,Science,68.00,Sci&Tech,Yes,84,Mkt&Fin,66.69,Placed,300000
85,M,70.00,Central,63.00,Others,Science,70.00,Sci&Tech,Yes,55,Mkt&Fin,62,Placed,300000
86,F,83.84,Others,89.83,Others,Commerce,77.20,Comm&Mgmt,Yes,78.74,Mkt&Fin,76.18,Placed,400000
87,M,62.00,Others,63.00,Others,Commerce,64.00,Comm&Mgmt,No,67,Mkt&Fin,57.03,Placed,220000
88,M,59.60,Central,51.00,Central,Science,60.00,Others,No,75,Mkt&HR,59.08,Not Placed,
89,F,66.00,Central,62.00,Central,Commerce,73.00,Comm&Mgmt,No,58,Mkt&HR,64.36,Placed,210000
90,F,84.00,Others,75.00,Others,Science,69.00,Sci&Tech,Yes,62,Mkt&HR,62.36,Placed,210000
91,F,85.00,Others,90.00,Others,Commerce,82.00,Comm&Mgmt,No,92,Mkt&Fin,68.03,Placed,300000
92,M,52.00,Central,57.00,Central,Commerce,50.80,Comm&Mgmt,No,67,Mkt&HR,62.79,Not Placed,
93,F,60.23,Central,69.00,Central,Science,66.00,Comm&Mgmt,No,72,Mkt&Fin,59.47,Placed,230000
94,M,52.00,Central,62.00,Central,Commerce,54.00,Comm&Mgmt,No,72,Mkt&HR,55.41,Not Placed,
95,M,58.00,Central,62.00,Central,Commerce,64.00,Comm&Mgmt,No,53.88,Mkt&Fin,54.97,Placed,260000
96,M,73.00,Central,78.00,Others,Commerce,65.00,Comm&Mgmt,Yes,95.46,Mkt&Fin,62.16,Placed,420000
97,F,76.00,Central,70.00,Central,Science,76.00,Comm&Mgmt,Yes,66,Mkt&Fin,64.44,Placed,300000
98,F,70.50,Central,62.50,Others,Commerce,61.00,Comm&Mgmt,No,93.91,Mkt&Fin,69.03,Not Placed,
99,F,69.00,Central,73.00,Central,Commerce,65.00,Comm&Mgmt,No,70,Mkt&Fin,57.31,Placed,220000
100,M,54.00,Central,82.00,Others,Commerce,63.00,Sci&Tech,No,50,Mkt&Fin,59.47,Not Placed,
101,F,45.00,Others,57.00,Others,Commerce,58.00,Comm&Mgmt,Yes,56.39,Mkt&HR,64.95,Not Placed,
102,M,63.00,Central,72.00,Central,Commerce,68.00,Comm&Mgmt,No,78,Mkt&HR,60.44,Placed,380000
103,F,77.00,Others,61.00,Others,Commerce,68.00,Comm&Mgmt,Yes,57.5,Mkt&Fin,61.31,Placed,300000
104,M,73.00,Central,78.00,Central,Science,73.00,Sci&Tech,Yes,85,Mkt&HR,65.83,Placed,240000
105,M,69.00,Central,63.00,Others,Science,65.00,Comm&Mgmt,Yes,55,Mkt&HR,58.23,Placed,360000
106,M,59.00,Central,64.00,Others,Science,58.00,Sci&Tech,No,85,Mkt&HR,55.3,Not Placed,
107,M,61.08,Others,50.00,Others,Science,54.00,Sci&Tech,No,71,Mkt&Fin,65.69,Not Placed,
108,M,82.00,Others,90.00,Others,Commerce,83.00,Comm&Mgmt,No,80,Mkt&HR,73.52,Placed,200000
109,M,61.00,Central,82.00,Central,Commerce,69.00,Comm&Mgmt,No,84,Mkt&Fin,58.31,Placed,300000
110,M,52.00,Central,63.00,Others,Science,65.00,Sci&Tech,Yes,86,Mkt&HR,56.09,Not Placed,
111,F,69.50,Central,70.00,Central,Science,72.00,Sci&Tech,No,57.2,Mkt&HR,54.8,Placed,250000
112,M,51.00,Others,54.00,Others,Science,61.00,Sci&Tech,No,60,Mkt&HR,60.64,Not Placed,
113,M,58.00,Others,61.00,Others,Commerce,61.00,Comm&Mgmt,No,58,Mkt&HR,53.94,Placed,250000
114,F,73.96,Others,79.00,Others,Commerce,67.00,Comm&Mgmt,No,72.15,Mkt&Fin,63.08,Placed,280000
115,M,65.00,Central,68.00,Others,Science,69.00,Comm&Mgmt,No,53.7,Mkt&HR,55.01,Placed,250000
116,F,73.00,Others,63.00,Others,Science,66.00,Comm&Mgmt,No,89,Mkt&Fin,60.5,Placed,216000
117,M,68.20,Central,72.80,Central,Commerce,66.60,Comm&Mgmt,Yes,96,Mkt&Fin,70.85,Placed,300000
118,M,77.00,Others,75.00,Others,Science,73.00,Sci&Tech,No,80,Mkt&Fin,67.05,Placed,240000
119,M,76.00,Central,80.00,Central,Science,78.00,Sci&Tech,Yes,97,Mkt&HR,70.48,Placed,276000
120,M,60.80,Central,68.40,Central,Commerce,64.60,Comm&Mgmt,Yes,82.66,Mkt&Fin,64.34,Placed,940000
121,M,58.00,Others,40.00,Others,Science,59.00,Comm&Mgmt,No,73,Mkt&HR,58.81,Not Placed,
122,F,64.00,Central,67.00,Others,Science,69.60,Sci&Tech,Yes,55.67,Mkt&HR,71.49,Placed,250000
123,F,66.50,Central,66.80,Central,Arts,69.30,Comm&Mgmt,Yes,80.4,Mkt&Fin,71,Placed,236000
124,M,74.00,Others,59.00,Others,Commerce,73.00,Comm&Mgmt,Yes,60,Mkt&HR,56.7,Placed,240000
125,M,67.00,Central,71.00,Central,Science,64.33,Others,Yes,64,Mkt&HR,61.26,Placed,250000
126,F,84.00,Central,73.00,Central,Commerce,73.00,Comm&Mgmt,No,75,Mkt&Fin,73.33,Placed,350000
127,F,79.00,Others,61.00,Others,Science,75.50,Sci&Tech,Yes,70,Mkt&Fin,68.2,Placed,210000
128,F,72.00,Others,60.00,Others,Science,69.00,Comm&Mgmt,No,55.5,Mkt&HR,58.4,Placed,250000
129,M,80.40,Central,73.40,Central,Science,77.72,Sci&Tech,Yes,81.2,Mkt&HR,76.26,Placed,400000
130,M,76.70,Central,89.70,Others,Commerce,66.00,Comm&Mgmt,Yes,90,Mkt&Fin,68.55,Placed,250000
131,M,62.00,Central,65.00,Others,Commerce,60.00,Comm&Mgmt,No,84,Mkt&Fin,64.15,Not Placed,
132,F,74.90,Others,57.00,Others,Science,62.00,Others,Yes,80,Mkt&Fin,60.78,Placed,360000
133,M,67.00,Others,68.00,Others,Commerce,64.00,Comm&Mgmt,Yes,74.4,Mkt&HR,53.49,Placed,300000
134,M,73.00,Central,64.00,Others,Commerce,77.00,Comm&Mgmt,Yes,65,Mkt&HR,60.98,Placed,250000
135,F,77.44,Central,92.00,Others,Commerce,72.00,Comm&Mgmt,Yes,94,Mkt&Fin,67.13,Placed,250000
136,F,72.00,Central,56.00,Others,Science,69.00,Comm&Mgmt,No,55.6,Mkt&HR,65.63,Placed,200000
137,F,47.00,Central,59.00,Central,Arts,64.00,Comm&Mgmt,No,78,Mkt&Fin,61.58,Not Placed,
138,M,67.00,Others,63.00,Central,Commerce,72.00,Comm&Mgmt,No,56,Mkt&HR,60.41,Placed,225000
139,F,82.00,Others,64.00,Others,Science,73.00,Sci&Tech,Yes,96,Mkt&Fin,71.77,Placed,250000
140,M,77.00,Central,70.00,Central,Commerce,59.00,Comm&Mgmt,Yes,58,Mkt&Fin,54.43,Placed,220000
141,M,65.00,Central,64.80,Others,Commerce,69.50,Comm&Mgmt,Yes,56,Mkt&Fin,56.94,Placed,265000
142,M,66.00,Central,64.00,Central,Science,60.00,Comm&Mgmt,No,60,Mkt&HR,61.9,Not Placed,
143,M,85.00,Central,60.00,Others,Science,73.43,Sci&Tech,Yes,60,Mkt&Fin,61.29,Placed,260000
144,M,77.67,Others,64.89,Others,Commerce,70.67,Comm&Mgmt,No,89,Mkt&Fin,60.39,Placed,300000
145,M,52.00,Others,50.00,Others,Arts,61.00,Comm&Mgmt,No,60,Mkt&Fin,58.52,Not Placed,
146,M,89.40,Others,65.66,Others,Science,71.25,Sci&Tech,No,72,Mkt&HR,63.23,Placed,400000
147,M,62.00,Central,63.00,Others,Science,66.00,Comm&Mgmt,No,85,Mkt&HR,55.14,Placed,233000
148,M,70.00,Central,74.00,Central,Commerce,65.00,Comm&Mgmt,No,83,Mkt&Fin,62.28,Placed,300000
149,F,77.00,Central,86.00,Central,Arts,56.00,Others,No,57,Mkt&Fin,64.08,Placed,240000
150,M,44.00,Central,58.00,Central,Arts,55.00,Comm&Mgmt,Yes,64.25,Mkt&HR,58.54,Not Placed,
151,M,71.00,Central,58.66,Central,Science,58.00,Sci&Tech,Yes,56,Mkt&Fin,61.3,Placed,690000
152,M,65.00,Central,65.00,Central,Commerce,75.00,Comm&Mgmt,No,83,Mkt&Fin,58.87,Placed,270000
153,F,75.40,Others,60.50,Central,Science,84.00,Sci&Tech,No,98,Mkt&Fin,65.25,Placed,240000
154,M,49.00,Others,59.00,Others,Science,65.00,Sci&Tech,Yes,86,Mkt&Fin,62.48,Placed,340000
155,M,53.00,Central,63.00,Others,Science,60.00,Comm&Mgmt,Yes,70,Mkt&Fin,53.2,Placed,250000
156,M,51.57,Others,74.66,Others,Commerce,59.90,Comm&Mgmt,Yes,56.15,Mkt&HR,65.99,Not Placed,
157,M,84.20,Central,69.40,Central,Science,65.00,Sci&Tech,Yes,80,Mkt&HR,52.72,Placed,255000
158,M,66.50,Central,62.50,Central,Commerce,60.90,Comm&Mgmt,No,93.4,Mkt&Fin,55.03,Placed,300000
159,M,67.00,Others,63.00,Others,Science,64.00,Sci&Tech,No,60,Mkt&Fin,61.87,Not Placed,
160,M,52.00,Central,49.00,Others,Commerce,58.00,Comm&Mgmt,No,62,Mkt&HR,60.59,Not Placed,
161,M,87.00,Central,74.00,Central,Science,65.00,Sci&Tech,Yes,75,Mkt&HR,72.29,Placed,300000
162,M,55.60,Others,51.00,Others,Commerce,57.50,Comm&Mgmt,No,57.63,Mkt&HR,62.72,Not Placed,
163,M,74.20,Central,87.60,Others,Commerce,77.25,Comm&Mgmt,Yes,75.2,Mkt&Fin,66.06,Placed,285000
164,M,63.00,Others,67.00,Others,Science,64.00,Sci&Tech,No,75,Mkt&Fin,66.46,Placed,500000
165,F,67.16,Central,72.50,Central,Commerce,63.35,Comm&Mgmt,No,53.04,Mkt&Fin,65.52,Placed,250000
166,F,63.30,Central,78.33,Others,Commerce,74.00,Comm&Mgmt,No,80,Mkt&Fin,74.56,Not Placed,
167,M,62.00,Others,62.00,Others,Commerce,60.00,Comm&Mgmt,Yes,63,Mkt&HR,52.38,Placed,240000
168,M,67.90,Others,62.00,Others,Science,67.00,Sci&Tech,Yes,58.1,Mkt&Fin,75.71,Not Placed,
169,F,48.00,Central,51.00,Central,Commerce,58.00,Comm&Mgmt,Yes,60,Mkt&HR,58.79,Not Placed,
170,M,59.96,Others,42.16,Others,Science,61.26,Sci&Tech,No,54.48,Mkt&HR,65.48,Not Placed,
171,F,63.40,Others,67.20,Others,Commerce,60.00,Comm&Mgmt,No,58.06,Mkt&HR,69.28,Not Placed,
172,M,80.00,Others,80.00,Others,Commerce,72.00,Comm&Mgmt,Yes,63.79,Mkt&Fin,66.04,Placed,290000
173,M,73.00,Others,58.00,Others,Commerce,56.00,Comm&Mgmt,No,84,Mkt&HR,52.64,Placed,300000
174,F,52.00,Others,52.00,Others,Science,55.00,Sci&Tech,No,67,Mkt&HR,59.32,Not Placed,
175,M,73.24,Others,50.83,Others,Science,64.27,Sci&Tech,Yes,64,Mkt&Fin,66.23,Placed,500000
176,M,63.00,Others,62.00,Others,Science,65.00,Sci&Tech,No,87.5,Mkt&HR,60.69,Not Placed,
177,F,59.00,Central,60.00,Others,Commerce,56.00,Comm&Mgmt,No,55,Mkt&HR,57.9,Placed,220000
178,F,73.00,Central,97.00,Others,Commerce,79.00,Comm&Mgmt,Yes,89,Mkt&Fin,70.81,Placed,650000
1_Final M,68.00,Others,56.00,Others,Science,68.00,Sci&Tech,No,73,Mkt&HR,68.07,Placed,350000
180,F,77.80,Central,64.00,Central,Science,64.20,Sci&Tech,No,75.5,Mkt&HR,72.14,Not Placed,
181,M,65.00,Central,71.50,Others,Commerce,62.80,Comm&Mgmt,Yes,57,Mkt&Fin,56.6,Placed,265000
182,M,62.00,Central,60.33,Others,Science,64.21,Sci&Tech,No,63,Mkt&HR,60.02,Not Placed,
183,M,52.00,Others,65.00,Others,Arts,57.00,Others,Yes,75,Mkt&Fin,59.81,Not Placed,
184,M,65.00,Central,77.00,Central,Commerce,69.00,Comm&Mgmt,No,60,Mkt&HR,61.82,Placed,276000
185,F,56.28,Others,62.83,Others,Commerce,59.79,Comm&Mgmt,No,60,Mkt&HR,57.29,Not Placed,
186,F,88.00,Central,72.00,Central,Science,78.00,Others,No,82,Mkt&HR,71.43,Placed,252000
187,F,52.00,Central,64.00,Central,Commerce,61.00,Comm&Mgmt,No,55,Mkt&Fin,62.93,Not Placed,
188,M,78.50,Central,65.50,Central,Science,67.00,Sci&Tech,Yes,95,Mkt&Fin,64.86,Placed,280000
189,M,61.80,Others,47.00,Others,Commerce,54.38,Comm&Mgmt,No,57,Mkt&Fin,56.13,Not Placed,
190,F,54.00,Central,77.60,Others,Commerce,69.20,Comm&Mgmt,No,95.65,Mkt&Fin,66.94,Not Placed,
191,F,64.00,Others,70.20,Central,Commerce,61.00,Comm&Mgmt,No,50,Mkt&Fin,62.5,Not Placed,
192,M,67.00,Others,61.00,Central,Science,72.00,Comm&Mgmt,No,72,Mkt&Fin,61.01,Placed,264000
193,M,65.20,Central,61.40,Central,Commerce,64.80,Comm&Mgmt,Yes,93.4,Mkt&Fin,57.34,Placed,270000
194,F,60.00,Central,63.00,Central,Arts,56.00,Others,Yes,80,Mkt&HR,56.63,Placed,300000
195,M,52.00,Others,55.00,Others,Commerce,56.30,Comm&Mgmt,No,59,Mkt&Fin,64.74,Not Placed,
196,M,66.00,Central,76.00,Central,Commerce,72.00,Comm&Mgmt,Yes,84,Mkt&HR,58.95,Placed,275000
197,M,72.00,Others,63.00,Others,Science,77.50,Sci&Tech,Yes,78,Mkt&Fin,54.48,Placed,250000
198,F,83.96,Others,53.00,Others,Science,91.00,Sci&Tech,No,59.32,Mkt&HR,69.71,Placed,260000
199,F,67.00,Central,70.00,Central,Commerce,65.00,Others,No,88,Mkt&HR,71.96,Not Placed,
200,M,69.00,Others,65.00,Others,Commerce,57.00,Comm&Mgmt,No,73,Mkt&HR,55.8,Placed,265000
201,M,69.00,Others,60.00,Others,Commerce,65.00,Comm&Mgmt,No,87.55,Mkt&Fin,52.81,Placed,300000
202,M,54.20,Central,63.00,Others,Science,58.00,Comm&Mgmt,No,79,Mkt&HR,58.44,Not Placed,
203,M,70.00,Central,63.00,Central,Science,66.00,Sci&Tech,No,61.28,Mkt&HR,60.11,Placed,240000
204,M,55.68,Others,61.33,Others,Commerce,56.87,Comm&Mgmt,No,66,Mkt&HR,58.3,Placed,260000
205,F,74.00,Others,73.00,Others,Commerce,73.00,Comm&Mgmt,Yes,80,Mkt&Fin,67.69,Placed,210000
206,M,61.00,Others,62.00,Others,Commerce,65.00,Comm&Mgmt,No,62,Mkt&Fin,56.81,Placed,250000
207,M,41.00,Central,42.00,Central,Science,60.00,Comm&Mgmt,No,97,Mkt&Fin,53.39,Not Placed,
208,M,83.33,Central,78.00,Others,Commerce,61.00,Comm&Mgmt,Yes,88.56,Mkt&Fin,71.55,Placed,300000
209,F,43.00,Central,60.00,Others,Science,65.00,Comm&Mgmt,No,92.66,Mkt&HR,62.92,Not Placed,
210,M,62.00,Central,72.00,Central,Commerce,65.00,Comm&Mgmt,No,67,Mkt&Fin,56.49,Placed,216000
211,M,80.60,Others,82.00,Others,Commerce,77.60,Comm&Mgmt,No,91,Mkt&Fin,74.49,Placed,400000
212,M,58.00,Others,60.00,Others,Science,72.00,Sci&Tech,No,74,Mkt&Fin,53.62,Placed,275000
213,M,67.00,Others,67.00,Others,Commerce,73.00,Comm&Mgmt,Yes,59,Mkt&Fin,69.72,Placed,295000
214,F,74.00,Others,66.00,Others,Commerce,58.00,Comm&Mgmt,No,70,Mkt&HR,60.23,Placed,204000
215,M,62.00,Central,58.00,Others,Science,53.00,Comm&Mgmt,No,89,Mkt&HR,60.22,Not Placed,`;

const quizData = [
    // Section 1: Core ML & Python
    {
        section: "Section 1: Core ML & Python",
        type: 'multiple-choice',
        question: "What is the primary purpose of cross-validation in machine learning?",
        options: [
            "To speed up the training process.",
            "To prevent overfitting and estimate model performance on unseen data.",
            "To reduce the number of features in the dataset.",
            "To visualize high-dimensional data."
        ],
        correctAnswer: 1
    },
    {
        section: "Section 1: Core ML & Python",
        type: 'coding',
        question: "Complete the Python function to fill missing 'age' values in a Pandas DataFrame with the mean age.",
        description: `\`\`\`python
import pandas as pd
import numpy as np

def fill_missing_age(df: pd.DataFrame) -> pd.DataFrame:
    # Your code here
    # It should calculate the mean of the 'age' column
    # and use it to fill any NaN values in that column.
    # Return the modified DataFrame.
    
    return df

# Example usage:
data = {'name': ['Alice', 'Bob', 'Charlie'], 'age': [25, np.nan, 30]}
df = pd.DataFrame(data)
df_filled = fill_missing_age(df)
\`\`\``,
        evaluationPrompt: "Evaluate the following Python code that's supposed to fill missing values in a pandas 'age' column with the mean. Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the code is a correct and complete solution) and `feedback` (string, your detailed evaluation explaining why it's correct or incorrect)."
    },
    {
        section: "Section 1: Core ML & Python",
        type: 'multiple-choice',
        question: "Which of the following metrics is most suitable for a classification task with a severe class imbalance?",
        options: ["Accuracy", "Precision-Recall AUC", "Mean Squared Error", "Pearson Correlation"],
        correctAnswer: 1
    },
    // Section 2: Deep Learning
    {
        section: "Section 2: Deep Learning",
        type: 'multiple-choice',
        question: "Which activation function is commonly used in the output layer of a neural network for binary classification?",
        options: ["ReLU", "Tanh", "Sigmoid", "Softmax"],
        correctAnswer: 2
    },
    {
        section: "Section 2: Deep Learning",
        type: 'multiple-choice',
        question: "What is the primary function of a Convolutional Neural Network (CNN)?",
        options: ["Processing sequential data like text", "Learning spatial hierarchies of features from images", "Reducing the dimensionality of data", "Clustering similar data points together"],
        correctAnswer: 1
    },
     {
        section: "Section 2: Deep Learning",
        type: 'coding',
        question: "Using PyTorch, define a simple neural network with one hidden layer.",
        description: `\`\`\`python
import torch
import torch.nn as nn

class SimpleNet(nn.Module):
    def __init__(self, input_size, hidden_size, output_size):
        super(SimpleNet, self).__init__()
        # Your code here
        # Define a linear layer from input_size to hidden_size
        # and another from hidden_size to output_size.

    def forward(self, x):
        # Your code here
        # Pass the input through the first linear layer,
        # apply a ReLU activation, then pass through the second linear layer.
        return x
\`\`\``,
        evaluationPrompt: "Evaluate this PyTorch code for a simple neural network. Does it correctly define the layers and the forward pass with a ReLU activation? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the code is a correct and complete solution) and `feedback` (string, your detailed evaluation explaining why it's correct or incorrect)."
    },
    // Section 3: Generative AI
    {
        section: "Section 3: Generative AI",
        type: 'multiple-choice',
        question: "What is 'Retrieval-Augmented Generation' (RAG)?",
        options: [
            "A technique for fine-tuning a model on a new dataset.",
            "A method to make model outputs longer and more detailed.",
            "An approach where a model retrieves external information to ground its generated responses.",
            "A type of model architecture."
        ],
        correctAnswer: 2
    },
    {
        section: "Section 3: Generative AI",
        type: 'prompting',
        question: "Your goal is to make the Gemini model act as a sarcastic, unhelpful assistant. Write a short system instruction to achieve this.",
        description: "A system instruction guides the model's behavior for the entire conversation. Your instruction should set the tone and personality.",
        evaluationPrompt: "Analyze this system instruction. Is it likely to make a large language model act as a sarcastic, unhelpful assistant? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the instruction is effective) and `feedback` (string, explaining why or why not, and providing a sample sarcastic response to 'What's the weather like today?' as part of your feedback)."
    },
     {
        section: "Section 3: Generative AI",
        type: 'multiple-choice',
        question: "What is 'few-shot prompting'?",
        options: [
            "Asking the model to respond with only a few words.",
            "A prompt that is not very effective.",
            "Providing a few examples of the desired task in the prompt to guide the model's output.",
            "The first prompt sent in a new conversation."
        ],
        correctAnswer: 2
    },
    // Section 4: Agentic AI
     {
        section: "Section 4: Agentic AI",
        type: 'multiple-choice',
        question: "In the context of AI agents, what does 'tool use' refer to?",
        options: [
            "The software used to develop the AI.",
            "The AI's ability to use external functions or APIs to perform actions.",
            "A specific type of screwdriver used for robot maintenance.",
            "The user interface of the AI application."
        ],
        correctAnswer: 1
    },
    {
        section: "Section 4: Agentic AI",
        type: 'prompting',
        question: "You have access to a tool (function) with the signature `search_flights(destination: str, date: str)`. Write a user prompt that would correctly trigger a function call to find flights to 'Tokyo' for 'tomorrow'.",
        description: "The model needs to understand the user's intent and extract the correct parameters ('destination' and 'date') to call the function. Your prompt should be natural language.",
        evaluationPrompt: "Analyze this user prompt. The goal is to trigger a function call `search_flights(destination: str, date: str)` to find flights to 'Tokyo' for 'tomorrow'. Does the user's prompt clearly state this intent and contain the necessary information? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the prompt is a good, natural language way to achieve the goal) and `feedback` (string, explaining your reasoning)."
    },
    {
        section: "Section 4: Agentic AI",
        type: 'multiple-choice',
        question: "Which of these best describes the 'ReAct' (Reason and Act) framework for AI agents?",
        options: [
            "A chemistry simulation software.",
            "A JavaScript framework for building user interfaces.",
            "A paradigm where agents verbally reason about a problem to determine the best action (tool) to take next.",
            "A method for improving model reaction time."
        ],
        correctAnswer: 2
    },
    // Section 5: Campus Placement Predictor
    {
        section: "Section 5: Campus Placement Predictor",
        type: 'coding',
        question: "Q1. Data Preprocessing",
        description: `You are provided with a dataset \`placement_data.csv\`. Write Python code to:
• Load the data using pandas.
• Handle missing values (e.g., impute the 'salary' column with the mean or median).
• Perform label encoding for categorical features (e.g., 'gender', 'degree_t').
• Split the data into training and testing sets (80/20 split), with 'status' as the target variable.
<details>
<summary>View placement_data.csv content</summary>
<pre><code>${placementDataCSV}</code></pre>
</details>
`,
        evaluationPrompt: "Evaluate this Python code for data preprocessing using pandas and scikit-learn, assuming the provided CSV data. Does it correctly load data, handle missing 'salary' values, encode categorical features ('gender', 'degree_t', etc.), and split the data for training with 'status' as the target? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the code is a correct and robust solution) and `feedback` (string, your detailed evaluation)."
    },
    {
        section: "Section 5: Campus Placement Predictor",
        type: 'coding',
        question: "Q2. Model Building",
        description: `Using scikit-learn and the preprocessed data from the previous step:
• Train at least 3 different classification models (e.g., Logistic Regression, Random Forest, XGBoost).
• Use cross-validation to evaluate and select the best-performing model.
• Save the final, trained model to a file using \`joblib\`.
`,
        evaluationPrompt: "Evaluate this scikit-learn code for model building. Does it correctly train at least 3 different classification models, use cross-validation to select the best one, and save the final model using joblib? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the code correctly implements these steps) and `feedback` (string, your detailed evaluation)."
    },
    {
        section: "Section 5: Campus Placement Predictor",
        type: 'coding',
        question: "Q3. Model Evaluation",
        description: `Using the best model from the previous step:
• Evaluate its performance on the test set.
• Print the confusion matrix, accuracy, precision, recall, and F1-score.
• Plot the ROC curve and compute the AUC score.
• In a comment, briefly explain why recall might be a particularly important metric in this placement prediction scenario.
`,
        evaluationPrompt: "Evaluate this Python code for model evaluation. Does it correctly calculate and display standard classification metrics (confusion matrix, accuracy, precision, recall, F1-score) and plot the ROC curve with AUC? Does it include a comment explaining the importance of recall in this context? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the code and the explanation are correct) and `feedback` (string, your detailed evaluation)."
    },
    {
        section: "Section 5: Campus Placement Predictor",
        type: 'prompting',
        question: "Q4. Deployment Simulation",
        description: `Describe the high-level steps to deploy the trained placement prediction model as a web application on a cloud platform (e.g., AWS, GCP, Azure). Your answer should cover:
• Creating an API endpoint (e.g., using Flask or FastAPI).
• Containerizing the application (e.g., using Docker).
• Key cloud services you would use for hosting the container and serving predictions.
`,
        evaluationPrompt: "Review this high-level deployment plan for the ML model. Does the plan describe a logical and standard approach covering an API (like Flask/FastAPI), containerization (Docker), and key cloud services? Your response MUST be a JSON object with two keys: `isCorrect` (boolean, true if the plan is feasible and covers the required points) and `feedback` (string, your detailed evaluation of the plan)."
    }
];


// --- APPLICATION STATE ---
type AppState = 'login' | 'quiz' | 'results';
let currentState: AppState = 'login';
let userEmail: string = '';
let currentQuestionIndex = 0;
const userAnswers = new Array(quizData.length).fill(null);
let timerInterval: number | null = null;
let elapsedTimeInSeconds = 0;

// --- DOM ELEMENTS ---
const root = document.getElementById('root');

// --- TIMER LOGIC ---
function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    const startTime = Date.now() - elapsedTimeInSeconds * 1000;
    timerInterval = window.setInterval(() => {
        elapsedTimeInSeconds = Math.floor((Date.now() - startTime) / 1000);
        const remainingTime = QUIZ_DURATION_SECONDS - elapsedTimeInSeconds;
        
        const timerElement = document.getElementById('timer');
        const timerContainer = timerElement?.parentElement;

        // Auto-submit when time is up
        if (remainingTime <= 0) {
            if (timerElement) timerElement.textContent = formatTime(0);
            completeQuiz();
            return;
        }

        if (timerElement) {
            timerElement.textContent = formatTime(remainingTime);
        }

        if (timerContainer) {
            if (remainingTime < 60) {
                timerContainer.classList.add('low-time');
            } else {
                timerContainer.classList.remove('low-time');
            }
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function completeQuiz() {
    stopTimer();

    // Save email to localStorage to prevent re-takes
    try {
        const completedEmails = JSON.parse(localStorage.getItem('completedAssessments') || '[]');
        if (userEmail && !completedEmails.includes(userEmail)) {
            completedEmails.push(userEmail);
            localStorage.setItem('completedAssessments', JSON.stringify(completedEmails));
        }
    } catch (e) {
        console.error("Could not save completion status to localStorage.", e);
    }
    
    currentState = 'results';
    render();
}


// --- RENDERING LOGIC ---
function render() {
    if (!root) return;
    root.innerHTML = ''; // Clear previous content

    const appContainer = document.createElement('div');

    switch (currentState) {
        case 'login':
            appContainer.appendChild(createLoginCard());
            break;
        case 'quiz':
            appContainer.innerHTML = `
                <header>
                    <h1>ML/AI Engineering Assessment</h1>
                    <div class="quiz-header-info">
                        <p>Candidate: <strong>${userEmail}</strong></p>
                        <p class="quiz-timer">Time Remaining: <span id="timer">${formatTime(QUIZ_DURATION_SECONDS - elapsedTimeInSeconds)}</span></p>
                    </div>
                </header>
            `;
            appContainer.appendChild(createQuestionCard(currentQuestionIndex));
            break;
        case 'results':
            appContainer.appendChild(createResultsCard());
            break;
    }

    root.appendChild(appContainer);
    attachEventListeners();
}

function createLoginCard() {
    const card = document.createElement('div');
    card.className = 'card login-card';
    card.innerHTML = `
        <header>
            <h1>ML/AI Engineering Assessment</h1>
            <p>Please enter your email to begin the 30-minute timed test.</p>
        </header>
        <div class="login-form">
            <input type="email" id="email-input" placeholder="your.email@example.com" required>
            <button id="start-btn" class="btn btn-primary">Start Assessment</button>
        </div>
    `;
    return card;
}

function createQuestionCard(index) {
    const question = quizData[index];
    const card = document.createElement('div');
    card.className = 'card';

    const isLastQuestion = index === quizData.length - 1;
    const nextButtonText = isLastQuestion ? 'Finish & See Results' : 'Next';

    let contentHtml = `
        <div class="progress-header">
            <h2>${question.section}</h2>
            <p>Question ${index + 1} of ${quizData.length}</p>
        </div>
        <div class="question-content">
            <h3>${question.question}</h3>
            ${question.description ? `<div class="description">${question.description.replace(/```python\n([\s\S]*?)```/g, '<pre><code>$1</code></pre>')}</div>` : ''}
    `;

    switch (question.type) {
        case 'multiple-choice':
            contentHtml += `
                <div class="options-container">
                    ${question.options.map((opt, i) => `
                        <div class="option">
                            <input type="radio" id="option${i}" name="mcq" value="${i}" ${userAnswers[index]?.answer === i ? 'checked' : ''}>
                            <label for="option${i}">${opt}</label>
                        </div>
                    `).join('')}
                </div>
            `;
            break;
        case 'coding':
            contentHtml += `
                <textarea class="code-editor" placeholder="Your Python code here...">${userAnswers[index]?.answer || ''}</textarea>
                <div class="evaluation-result" id="eval-result" style="display: none;"></div>
            `;
            break;
        case 'prompting':
             contentHtml += `
                <textarea class="prompt-editor" placeholder="Your prompt here...">${userAnswers[index]?.answer || ''}</textarea>
                <div class="evaluation-result" id="eval-result" style="display: none;"></div>
            `;
            break;
    }
    
    contentHtml += `</div>`; // Close question-content

    let backButtonHtml = '';
    if (index > 0) {
        backButtonHtml = `<button id="back-btn" class="btn btn-secondary">Back</button>`;
    }

    let actionButtonHtml = '';
    if (question.type === 'coding' || question.type === 'prompting') {
         actionButtonHtml = `<button id="run-btn" class="btn btn-secondary">Run & Evaluate</button>`;
    }

    card.innerHTML = contentHtml + `
        <div class="navigation-buttons">
            ${backButtonHtml}
            <div style="margin-left: auto; display: flex; gap: 1rem;">
                ${actionButtonHtml}
                <button id="next-btn" class="btn btn-primary" ${userAnswers[index] === null ? 'disabled' : ''}>${nextButtonText}</button>
            </div>
        </div>
    `;

    return card;
}

function createResultsCard() {
    const card = document.createElement('div');
    card.className = 'card results-card';

    const timeRanOut = elapsedTimeInSeconds >= QUIZ_DURATION_SECONDS;
    let mcqCorrectCount = 0;
    let practicalCorrectCount = 0;
    
    const mcqTotal = quizData.filter(q => q.type === 'multiple-choice').length;
    const practicalTotal = quizData.filter(q => q.type === 'coding' || q.type === 'prompting').length;

    quizData.forEach((q, i) => {
        const userAnswer = userAnswers[i];
        if (q.type === 'multiple-choice' && userAnswer?.answer === q.correctAnswer) {
            mcqCorrectCount++;
        }
        if ((q.type === 'coding' || q.type === 'prompting') && userAnswer?.isCorrect === true) {
             practicalCorrectCount++;
        }
    });

    const totalScore = mcqCorrectCount + practicalCorrectCount;

    let resultsDetailsHtml = '<div class="results-breakdown">';
    quizData.forEach((q, i) => {
        const userAnswer = userAnswers[i];
        resultsDetailsHtml += `<div class="result-item">`;
        resultsDetailsHtml += `<h4>Q${i+1}: ${q.question}</h4>`;

        if (q.type === 'multiple-choice') {
            const isCorrect = userAnswer?.answer === q.correctAnswer;
            const userAnswerText = userAnswer !== null ? q.options[userAnswer.answer] : 'Not Answered';
            resultsDetailsHtml += `
                <p class="user-answer ${isCorrect ? 'correct' : 'incorrect'}">
                    Your Answer: ${userAnswerText} ${isCorrect ? '✔' : '✘'}
                </p>
            `;
        } else { // Coding or Prompting
            const isCorrect = userAnswer?.isCorrect === true;
            resultsDetailsHtml += `
                <p class="user-answer ${isCorrect ? 'correct' : 'incorrect'}">
                    Evaluation: ${isCorrect ? 'Correct ✔' : 'Incorrect ✘'}
                </p>
                <p class="user-answer">Your Submission:</p>
                <pre class="code-block">${userAnswer?.answer || 'Not Answered'}</pre>
                <p class="feedback-title">AI Feedback:</p>
                <pre class="feedback-block">${userAnswer?.feedback || 'Not Evaluated'}</pre>
            `;
        }
        resultsDetailsHtml += `</div>`;
    });
    resultsDetailsHtml += '</div>';
    
    card.innerHTML = `
        <h2>Assessment Complete!</h2>
        ${timeRanOut ? `<p class="time-up-message"><strong>Time's up!</strong> Your assessment was submitted automatically.</p>` : ''}
        
        <div class="final-score-container">
            <div class="score-circle">
                <span id="final-score-value">${totalScore} / ${quizData.length}</span>
            </div>
            <h3>Your Total Score</h3>
        </div>

        <p>Candidate: <strong>${userEmail}</strong></p>
        <div class="results-summary">
            <p class="score">
                <strong>Total Score:</strong>
                <span class="score-correct">${totalScore}</span> out of <span class="score-total">${quizData.length}</span>
            </p>
             <p>MCQ Score: ${mcqCorrectCount} / ${mcqTotal}</p>
             <p>Practical Questions Correct: ${practicalCorrectCount} / ${practicalTotal}</p>
            <p class="time-taken">
                Time Taken: <strong>${formatTime(elapsedTimeInSeconds)}</strong>
            </p>
        </div>
        <p>The detailed breakdown below includes AI feedback on practical questions.</p>
        <div class="navigation-buttons" style="justify-content: center; gap: 1rem;">
            <button id="copy-results-btn" class="btn btn-secondary">Copy Results for Interviewer</button>
            <button id="restart-btn" class="btn btn-primary">Try Again</button>
        </div>
        <hr>
        ${resultsDetailsHtml}
    `;
    return card;
}


// --- EVENT HANDLING ---
function attachEventListeners() {
    // Login
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            const emailInput = document.getElementById('email-input') as HTMLInputElement;
            const email = emailInput.value.trim();

            if (!email || !email.includes('@')) {
                alert('Please enter a valid email address.');
                return;
            }

            // Check if user has already taken the test
            try {
                const completedEmails = JSON.parse(localStorage.getItem('completedAssessments') || '[]');
                if (completedEmails.includes(email)) {
                    alert('This email address has already completed the assessment. Please use a different email to try again.');
                    return;
                }
            } catch (e) {
                console.error("Could not check completion status from localStorage.", e);
            }

            userEmail = email;
            currentState = 'quiz';
            startTimer();
            render();
        });
    }

    // Navigation
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentQuestionIndex < quizData.length - 1) {
                currentQuestionIndex++;
                render();
            } else {
                completeQuiz();
            }
        });
    }

    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (currentQuestionIndex > 0) {
                currentQuestionIndex--;
                render();
            }
        });
    }

    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            stopTimer();
            elapsedTimeInSeconds = 0;
            currentState = 'login';
            userEmail = '';
            currentQuestionIndex = 0;
            userAnswers.fill(null);
            render();
        });
    }
    
     const copyResultsBtn = document.getElementById('copy-results-btn');
    if (copyResultsBtn) {
        copyResultsBtn.addEventListener('click', handleCopyResults);
    }
    
    // Answering questions
    const options = document.querySelectorAll('.option input[type="radio"]');
    options.forEach(option => {
        option.addEventListener('change', (e) => {
            const selectedValue = parseInt((e.target as HTMLInputElement).value, 10);
            userAnswers[currentQuestionIndex] = { answer: selectedValue };
            document.getElementById('next-btn')?.removeAttribute('disabled');
        });
    });

    const runBtn = document.getElementById('run-btn');
    if (runBtn) {
        runBtn.addEventListener('click', handleEvaluation);
    }
}

async function handleEvaluation() {
    const runBtn = document.getElementById('run-btn') as HTMLButtonElement;
    const nextBtn = document.getElementById('next-btn') as HTMLButtonElement;
    const evalResultDiv = document.getElementById('eval-result');
    const question = quizData[currentQuestionIndex];
    const editor = document.querySelector('.code-editor, .prompt-editor') as HTMLTextAreaElement;
    const userInput = editor.value.trim();

    if (!userInput) {
        evalResultDiv.style.display = 'block';
        evalResultDiv.innerHTML = `<h4>Feedback</h4><pre>Please provide an answer before evaluating.</pre>`;
        return;
    }
    
    // Store the answer first
    userAnswers[currentQuestionIndex] = { ...userAnswers[currentQuestionIndex], answer: userInput };

    runBtn.disabled = true;
    runBtn.innerHTML = `<span class="loading-spinner"></span>Evaluating...`;
    evalResultDiv.style.display = 'block';
    evalResultDiv.innerHTML = `<h4>Feedback</h4><pre>Generating feedback from Gemini...</pre>`;
    
    try {
        const promptText = question.evaluationPrompt + `\n\n\`\`\`\n${userInput}\n\`\`\``;

        const responseSchema = {
            type: Type.OBJECT,
            properties: {
                isCorrect: { type: Type.BOOLEAN },
                feedback: { type: Type.STRING },
            },
            required: ['isCorrect', 'feedback'],
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: promptText,
            config: {
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
        });
        
        let evaluation = { isCorrect: false, feedback: "Error parsing evaluation." };
        try {
             // The response.text is already a parsed JSON object when responseMimeType is set
            evaluation = JSON.parse(response.text);
        } catch (e) {
            console.error("Failed to parse JSON response:", response.text);
            evaluation.feedback = "Couldn't parse the evaluation from the AI. The raw response was:\n\n" + response.text;
        }
        
        evalResultDiv.innerHTML = `<h4>Feedback</h4><pre>${evaluation.feedback}</pre>`;
        userAnswers[currentQuestionIndex] = {
            ...userAnswers[currentQuestionIndex],
            feedback: evaluation.feedback,
            isCorrect: evaluation.isCorrect
        };
        nextBtn.removeAttribute('disabled');

    } catch (error) {
        console.error("Gemini API Error:", error);
        const errorMessage = "Could not get feedback from the API. Please check the console for details.";
        evalResultDiv.innerHTML = `<h4>Error</h4><pre>${errorMessage}</pre>`;
        userAnswers[currentQuestionIndex] = { ...userAnswers[currentQuestionIndex], feedback: `Error: ${error.message}`, isCorrect: false };
    } finally {
        runBtn.disabled = false;
        runBtn.innerHTML = `Run & Evaluate`;
    }
}

function handleCopyResults() {
    const copyBtn = document.getElementById('copy-results-btn');
    let report = `ML/AI Engineering Assessment Results\n`;
    report += `=====================================\n\n`;
    report += `Candidate: ${userEmail}\n`;
    report += `Time Taken: ${formatTime(elapsedTimeInSeconds)}\n`;

    let mcqCorrectCount = 0;
    let practicalCorrectCount = 0;
    const mcqTotal = quizData.filter(q => q.type === 'multiple-choice').length;
    const practicalTotal = quizData.filter(q => q.type === 'coding' || q.type === 'prompting').length;

    quizData.forEach((q, i) => {
        const userAnswer = userAnswers[i];
        if (q.type === 'multiple-choice' && userAnswer?.answer === q.correctAnswer) {
            mcqCorrectCount++;
        }
        if ((q.type === 'coding' || q.type === 'prompting') && userAnswer?.isCorrect === true) {
             practicalCorrectCount++;
        }
    });

    const totalScore = mcqCorrectCount + practicalCorrectCount;
    report += `Total Score: ${totalScore} / ${quizData.length}\n`;
    report += `MCQ Score: ${mcqCorrectCount} / ${mcqTotal}\n`;
    report += `Practical Questions Correct: ${practicalCorrectCount} / ${practicalTotal}\n\n`;
    report += `--- Detailed Review ---\n\n`;

    quizData.forEach((q, i) => {
        const userAnswer = userAnswers[i];
        report += `Q${i+1} (${q.section}): ${q.question}\n`;
        
        if (q.type === 'multiple-choice') {
            const isCorrect = userAnswer?.answer === q.correctAnswer;
            const userAnswerText = userAnswer !== null ? q.options[userAnswer.answer] : 'Not Answered';
            report += `  - Your Answer: ${userAnswerText} (${isCorrect ? 'Correct' : 'Incorrect'})\n`;
            if (!isCorrect) {
                // Correct answer is intentionally not shown
            }
        } else { // Coding or Prompting
            const isCorrect = userAnswer?.isCorrect === true;
            report += `  - Evaluation: ${isCorrect ? 'Correct' : 'Incorrect'}\n`;
            report += `  - Submission:\n\`\`\`\n${userAnswer?.answer || 'Not Answered'}\n\`\`\`\n`;
            report += `  - AI Feedback:\n${userAnswer?.feedback || 'Not Evaluated'}\n`;
        }
        report += `\n--------------------------------\n\n`;
    });
    
    navigator.clipboard.writeText(report).then(() => {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy Results for Interviewer'; }, 2000);
    }).catch(err => {
        console.error('Failed to copy results: ', err);
        copyBtn.textContent = 'Copy Failed!';
        setTimeout(() => { copyBtn.textContent = 'Copy Results for Interviewer'; }, 2000);
    });
}

// --- INITIAL RENDER ---
document.addEventListener('DOMContentLoaded', render);