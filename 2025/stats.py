import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
from datetime import datetime

# Load the data
df = pd.read_csv('taco_bell_history.csv')

# Convert date column to datetime (adjust column name as needed)
# Assuming the date column might be named 'date', 'Date', 'order_date', etc.
date_columns = [col for col in df.columns if 'date' in col.lower()]
if date_columns:
    date_col = date_columns[0]
    df[date_col] = pd.to_datetime(df[date_col])
    df['year_month'] = df[date_col].dt.to_period('M')
    df['month'] = df[date_col].dt.month
    df['year'] = df[date_col].dt.year
    df['day_of_week'] = df[date_col].dt.dayofweek
    df['hour'] = df[date_col].dt.hour
    df['date_only'] = df[date_col].dt.date

# Find the Total column
total_columns = [col for col in df.columns if 'total' in col.lower()]
if total_columns:
    total_col = total_columns[0]
    total_spent = df[total_col].sum()
else:
    total_spent = 0
    total_col = None

# General Statistics
print("=" * 50)
print("TACO BELL ORDER HISTORY STATISTICS")
print("=" * 50)
print(f"\nTotal Orders: {len(df)}")
if total_col:
    print(f"Total Money Spent: ${total_spent:.2f}")
print(f"Date Range: {df[date_col].min()} to {df[date_col].max()}")
print(f"\nDataset Info:")
print(df.info())
print(f"\nBasic Statistics:")
print(df.describe())
print(f"\nColumn Names:")
print(df.columns.tolist())

# Count statistics for categorical columns
print(f"\nValue Counts for Each Column:")
for col in df.columns:
    if df[col].dtype == 'object' or df[col].nunique() < 20:
        print(f"\n{col}:")
        print(df[col].value_counts().head(10))

# Monthly Histogram
plt.figure(figsize=(14, 6))
monthly_counts = df.groupby('year_month').size()
monthly_counts.plot(kind='bar')
plt.title('Monthly Order Frequency', fontsize=16, fontweight='bold')
plt.xlabel('Month', fontsize=12)
plt.ylabel('Number of Orders', fontsize=12)
plt.xticks(rotation=45, ha='right')
plt.tight_layout()
plt.savefig('monthly_histogram.png', dpi=300, bbox_inches='tight')
print(f"\nMonthly histogram saved as 'monthly_histogram.png'")

# Heat Map - GitHub-style daily activity grid
plt.figure(figsize=(16, 4))
daily_counts = df.groupby('date_only').size()
date_range = pd.date_range(start=df[date_col].min(), end=df[date_col].max(), freq='D')
daily_activity = pd.Series(index=date_range, dtype=int)
for date in date_range:
    daily_activity[date] = daily_counts.get(date.date(), 0)

# Create grid data: rows are days of week, columns are weeks
start_date = date_range[0]
end_date = date_range[-1]
start_weekday = start_date.dayofweek
num_days = len(date_range)
num_weeks = int(np.ceil((num_days + start_weekday) / 7))

grid_data = np.zeros((7, num_weeks))
week_labels = []

for i, date in enumerate(date_range):
    week_idx = (i + start_weekday) // 7
    day_idx = date.dayofweek
    grid_data[day_idx, week_idx] = daily_activity[date]
    if day_idx == 0:
        week_labels.append(date.strftime('%Y-%m'))

sns.heatmap(grid_data, cmap='Greens', linewidths=1, linecolor='white', 
            cbar_kws={'label': 'Orders'}, square=True, vmin=0)
plt.title('Daily Order Activity (GitHub-style)', fontsize=16, fontweight='bold')
plt.xlabel('Week', fontsize=12)
plt.ylabel('Day of Week', fontsize=12)
plt.yticks([0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rotation=0)
plt.xticks([])
plt.tight_layout()
plt.savefig('order_heatmap.png', dpi=300, bbox_inches='tight')
print(f"Order heatmap saved as 'order_heatmap.png'")

# Additional visualizations
plt.figure(figsize=(10, 6))
df['day_of_week'].value_counts().sort_index().plot(kind='bar')
plt.title('Orders by Day of Week', fontsize=16, fontweight='bold')
plt.xlabel('Day of Week (0=Monday, 6=Sunday)', fontsize=12)
plt.ylabel('Number of Orders', fontsize=12)
plt.xticks([0, 1, 2, 3, 4, 5, 6], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rotation=45)
plt.tight_layout()
plt.savefig('day_of_week_distribution.png', dpi=300, bbox_inches='tight')
print(f"Day of week distribution saved as 'day_of_week_distribution.png'")

print("\n" + "=" * 50)
print("Analysis Complete!")
print("=" * 50)
