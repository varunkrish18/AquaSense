package com.aquasense.swing;

import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Font;
import java.awt.GridLayout;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.swing.BorderFactory;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.SwingConstants;
import javax.swing.SwingUtilities;
import javax.swing.SwingWorker;
import javax.swing.Timer;
import javax.swing.table.AbstractTableModel;

/**
 * Pure Java Swing dashboard for AquaSense water quality monitoring,
 * optimized for fast startup and low-overhead rendering in Webswing.
 */
public class AquaSenseDashboard extends JFrame {

    private static final String API_URL = "https://declaration-undo-urls-extensions.trycloudflare.com/api/readings";
    private static final int POLL_INTERVAL_MS = 2000;
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);

    private static final Color NAVY = new Color(18, 32, 58);
    private static final Color BG = new Color(242, 246, 252);
    private static final Color CONNECTED_GREEN = new Color(30, 160, 80);

    private static final Pattern OBJECT_PATTERN = Pattern.compile("\\{[^{}]*\\}");
    private static final Pattern ID_PATTERN = fieldPattern("id");
    private static final Pattern TDS_PATTERN = fieldPattern("tds");
    private static final Pattern TURBIDITY_PATTERN = fieldPattern("turbidity");
    private static final Pattern AI_STATUS_PATTERN = fieldPattern("ai_status");
    private static final Pattern RECORDED_AT_PATTERN = fieldPattern("recorded_at");

    private static final DateTimeFormatter TS_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    private static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");

    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .connectTimeout(REQUEST_TIMEOUT)
            .version(HttpClient.Version.HTTP_2)
            .build();

    private static final HttpRequest READINGS_REQUEST = HttpRequest.newBuilder()
            .uri(URI.create(API_URL))
            .timeout(REQUEST_TIMEOUT)
            .header("Accept", "application/json")
            .GET()
            .build();

    private final JLabel tdsValue;
    private final JLabel turbidityValue;
    private final JLabel aiValue;
    private final JLabel totalValue;
    private final JLabel connectionValue;
    private final ReadingsTableModel tableModel;
    private final AtomicBoolean loading = new AtomicBoolean(false);

    private volatile String lastRawJson = null;

    public AquaSenseDashboard() {
        setTitle("AquaSense - Water Quality Monitoring");
        setSize(1150, 720);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);

        JPanel root = new JPanel(new BorderLayout(15, 15));
        root.setBackground(BG);
        root.setBorder(BorderFactory.createEmptyBorder(20, 25, 20, 25));

        JPanel header = new JPanel(new BorderLayout());
        header.setBackground(NAVY);
        header.setBorder(BorderFactory.createEmptyBorder(20, 25, 20, 25));

        JLabel title = new JLabel("AquaSense");
        title.setForeground(Color.WHITE);
        title.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 30));

        JLabel subtitle = new JLabel("ESP32 Water Quality Monitoring");
        subtitle.setForeground(Color.LIGHT_GRAY);

        JPanel titleGroup = new JPanel(new GridLayout(2, 1));
        titleGroup.setOpaque(false);
        titleGroup.add(title);
        titleGroup.add(subtitle);

        connectionValue = new JLabel("Connecting...");
        connectionValue.setForeground(Color.YELLOW);

        header.add(titleGroup, BorderLayout.WEST);
        header.add(connectionValue, BorderLayout.EAST);
        root.add(header, BorderLayout.NORTH);

        JPanel cardsPanel = new JPanel(new GridLayout(1, 4, 15, 15));
        cardsPanel.setOpaque(false);

        tdsValue = new JLabel("-- ppm");
        turbidityValue = new JLabel("--");
        aiValue = new JLabel("WAITING");
        totalValue = new JLabel("0");

        cardsPanel.add(createCard("TDS LEVEL", tdsValue, new Color(40, 110, 210)));
        cardsPanel.add(createCard("TURBIDITY (EST.)", turbidityValue, new Color(0, 150, 130)));
        cardsPanel.add(createCard("EDGE AI STATUS", aiValue, new Color(140, 90, 200)));
        cardsPanel.add(createCard("TOTAL READINGS", totalValue, new Color(220, 145, 40)));

        JPanel centerPanel = new JPanel(new BorderLayout(15, 20));
        centerPanel.setOpaque(false);
        centerPanel.add(cardsPanel, BorderLayout.NORTH);

        tableModel = new ReadingsTableModel();
        JTable table = new JTable(tableModel);
        table.setRowHeight(32);
        table.setFont(new Font(Font.SANS_SERIF, Font.PLAIN, 13));
        table.getTableHeader().setFont(new Font(Font.SANS_SERIF, Font.BOLD, 13));
        table.setFillsViewportHeight(true);
        table.setAutoCreateRowSorter(false);

        JScrollPane scrollPane = new JScrollPane(table);

        JPanel tableContainer = new JPanel(new BorderLayout());
        tableContainer.setBackground(Color.WHITE);
        tableContainer.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        JLabel tableTitle = new JLabel("Recent Water Quality Readings");
        tableTitle.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 19));
        tableTitle.setBorder(BorderFactory.createEmptyBorder(0, 0, 15, 0));

        tableContainer.add(tableTitle, BorderLayout.NORTH);
        tableContainer.add(scrollPane, BorderLayout.CENTER);

        centerPanel.add(tableContainer, BorderLayout.CENTER);
        root.add(centerPanel, BorderLayout.CENTER);

        JLabel footer = new JLabel("AquaSense | ESP32 + Java + SQLite + Edge AI");
        footer.setHorizontalAlignment(SwingConstants.CENTER);
        root.add(footer, BorderLayout.SOUTH);

        add(root);

        Timer timer = new Timer(POLL_INTERVAL_MS, e -> fetchReadings());
        timer.setInitialDelay(0);
        timer.start();
    }

    private JPanel createCard(String labelText, JLabel valueLabel, Color accent) {
        JPanel card = new JPanel(new GridLayout(2, 1, 5, 10));
        card.setBackground(Color.WHITE);
        card.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 5, 0, 0, accent),
                BorderFactory.createEmptyBorder(20, 15, 20, 10)
        ));

        JLabel title = new JLabel(labelText);
        title.setForeground(Color.GRAY);
        title.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 12));

        valueLabel.setForeground(accent);
        valueLabel.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 23));

        card.add(title);
        card.add(valueLabel);
        return card;
    }

    private void fetchReadings() {
        if (!loading.compareAndSet(false, true)) {
            return;
        }

        new SwingWorker<ParsedReadings, Void>() {
            @Override
            protected ParsedReadings doInBackground() throws Exception {
                HttpResponse<String> response = HTTP_CLIENT.send(
                        READINGS_REQUEST,
                        HttpResponse.BodyHandlers.ofString()
                );
                if (response.statusCode() != 200) {
                    throw new java.io.IOException("HTTP " + response.statusCode());
                }
                String body = response.body();
                if (body.equals(lastRawJson)) {
                    return ParsedReadings.UNCHANGED;
                }
                ParsedReadings parsed = parseReadings(body);
                lastRawJson = body;
                return parsed;
            }

            @Override
            protected void done() {
                try {
                    ParsedReadings result = get();
                    if (result != ParsedReadings.UNCHANGED) {
                        applyReadings(result);
                    }
                    if (!"Backend Connected".equals(connectionValue.getText())) {
                        connectionValue.setText("Backend Connected");
                        connectionValue.setForeground(CONNECTED_GREEN);
                    }
                } catch (Exception ex) {
                    if (!"Backend Offline".equals(connectionValue.getText())) {
                        connectionValue.setText("Backend Offline");
                        connectionValue.setForeground(Color.RED);
                    }
                    System.out.println(ex.getMessage());
                } finally {
                    loading.set(false);
                }
            }
        }.execute();
    }

    private static Pattern fieldPattern(String key) {
        return Pattern.compile("\"" + Pattern.quote(key) + "\"\\s*:\\s*(?:\"([^\"]*)\"|(-?\\d+(?:\\.\\d+)?))");
    }

    private static String getField(String jsonObject, Pattern pattern) {
        Matcher matcher = pattern.matcher(jsonObject);
        if (matcher.find()) {
            String quoted = matcher.group(1);
            return quoted != null ? quoted : matcher.group(2);
        }
        return "--";
    }

    private static String formatTimestamp(String raw) {
        try {
            LocalDateTime dt = LocalDateTime.parse(raw, TS_FORMATTER);
            return dt.atZone(ZoneOffset.UTC)
                    .withZoneSameInstant(IST_ZONE)
                    .format(TS_FORMATTER);
        } catch (Exception e) {
            return raw;
        }
    }

    private static ParsedReadings parseReadings(String json) {
        List<Object[]> rows = new ArrayList<>();
        String latestTds = "-- ppm";
        String latestTurbidity = "--";
        String latestAi = "WAITING";

        Matcher matcher = OBJECT_PATTERN.matcher(json);
        boolean first = true;
        while (matcher.find()) {
            String obj = matcher.group();
            String id = getField(obj, ID_PATTERN);
            String tds = getField(obj, TDS_PATTERN);
            String turbidity = getField(obj, TURBIDITY_PATTERN);
            String aiStatus = getField(obj, AI_STATUS_PATTERN);
            String recordedAt = formatTimestamp(getField(obj, RECORDED_AT_PATTERN));

            if (first) {
                latestTds = tds + " ppm";
                latestTurbidity = turbidity;
                latestAi = aiStatus;
                first = false;
            }
            rows.add(new Object[] { id, tds, turbidity, aiStatus, recordedAt });
        }

        return new ParsedReadings(rows, latestTds, latestTurbidity, latestAi);
    }

    private void applyReadings(ParsedReadings data) {
        tdsValue.setText(data.latestTds);
        turbidityValue.setText(data.latestTurbidity);
        aiValue.setText(data.latestAi);
        totalValue.setText(String.valueOf(data.rows.size()));
        tableModel.setRows(data.rows);
    }

    private static final class ParsedReadings {
        static final ParsedReadings UNCHANGED = new ParsedReadings(
                Collections.emptyList(), "-- ppm", "--", "WAITING"
        );

        final List<Object[]> rows;
        final String latestTds;
        final String latestTurbidity;
        final String latestAi;

        ParsedReadings(List<Object[]> rows, String latestTds, String latestTurbidity, String latestAi) {
            this.rows = rows;
            this.latestTds = latestTds;
            this.latestTurbidity = latestTurbidity;
            this.latestAi = latestAi;
        }
    }

    private static final class ReadingsTableModel extends AbstractTableModel {
        private static final String[] COLUMNS = {
            "ID", "TDS (ppm)", "Turbidity (estimate)", "AI Status", "Recorded At (IST)"
        };

        private List<Object[]> rows = Collections.emptyList();

        void setRows(List<Object[]> newRows) {
            this.rows = newRows;
            fireTableDataChanged();
        }

        @Override
        public int getRowCount() {
            return rows.size();
        }

        @Override
        public int getColumnCount() {
            return COLUMNS.length;
        }

        @Override
        public String getColumnName(int column) {
            return COLUMNS[column];
        }

        @Override
        public Object getValueAt(int rowIndex, int columnIndex) {
            return rows.get(rowIndex)[columnIndex];
        }

        @Override
        public boolean isCellEditable(int rowIndex, int columnIndex) {
            return false;
        }
    }

    public static void main(String[] args) {
        System.setProperty("awt.useSystemAAFontSettings", "on");
        System.setProperty("swing.aatext", "true");
        SwingUtilities.invokeLater(() -> {
            AquaSenseDashboard dashboard = new AquaSenseDashboard();
            dashboard.setVisible(true);
        });
    }
}
