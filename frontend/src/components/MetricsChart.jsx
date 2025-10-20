import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MetricsChart = ({ data, metrics, title, height = 300 }) => {
  const colors = {
    cpu_usage: '#3b82f6',
    memory_usage: '#10b981',
    bandwidth_in: '#8b5cf6',
    bandwidth_out: '#f59e0b',
    response_time: '#ef4444'
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatValue = (value, metric) => {
    if (metric.includes('bandwidth')) {
      return `${value.toFixed(2)} Mbps`;
    }
    if (metric === 'response_time') {
      return `${value.toFixed(0)} ms`;
    }
    return `${value.toFixed(1)}%`;
  };

  const styles = {
    container: {
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      marginBottom: '20px'
    },
    title: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '16px'
    },
    noData: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: `${height}px`,
      color: '#6b7280',
      fontSize: '14px'
    },
    chartContainer: {
      width: '100%',
      height: `${height}px`
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const tooltipStyles = {
        container: {
          backgroundColor: '#ffffff',
          padding: '12px',
          border: '1px solid #e5e7eb',
          borderRadius: '6px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        },
        time: {
          fontSize: '12px',
          fontWeight: '600',
          color: '#6b7280',
          marginBottom: '8px'
        },
        item: {
          fontSize: '12px',
          color: '#1f2937',
          marginBottom: '4px',
          display: 'flex',
          alignItems: 'center'
        },
        dot: {
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          marginRight: '8px',
          display: 'inline-block'
        }
      };

      return (
        <div style={tooltipStyles.container}>
          <div style={tooltipStyles.time}>{formatTimestamp(label)}</div>
          {payload.map((entry, index) => (
            <div key={index} style={tooltipStyles.item}>
              <span style={{ ...tooltipStyles.dot, backgroundColor: entry.color }}></span>
              <span>{entry.name}: {formatValue(entry.value, entry.dataKey)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!data || data.length === 0) {
    return (
      <div style={styles.container}>
        {title && <h3 style={styles.title}>{title}</h3>}
        <div style={styles.noData}>No data available</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {title && <h3 style={styles.title}>{title}</h3>}
      <div style={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatTimestamp}
              style={{ fontSize: '12px', fill: '#6b7280' }}
            />
            <YAxis
              style={{ fontSize: '12px', fill: '#6b7280' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              iconType="circle"
            />
            {metrics.map((metric) => (
              <Line
                key={metric}
                type="monotone"
                dataKey={metric}
                name={metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                stroke={colors[metric] || '#6b7280'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricsChart;
