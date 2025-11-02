All the services are up and running. Here’s how you can access Grafana and start exploring your logs:

  2. Access Grafana

  Open your web browser and go to http://localhost:3001.

   * Username: admin
   * Password: admin

  You'll be prompted to change your password after logging in for the first time.

  3. Add Loki as a Data Source

   1. In the Grafana side menu, navigate to Connections > Data Sources.
   2. Click Add new data source.
   3. Select Loki from the list.
   4. In the Loki server URL field, enter http://loki:3100.
   5. Click Save & test. You should see a message that says "Data source connected and labels found."

  4. Query Your Logs

   1. In the Grafana side menu, click Explore.
   2. At the top of the page, make sure the Loki data source is selected.
   3. In the Log browser input, you can enter a query to filter your logs. For example, to see all logs from your application, you can use the query 
      {job="nodejs-app-logs"}.
   4. To see the logs for a specific request, you can filter by the requestId. For example: {job="nodejs-app-logs"} | json | 
      requestId="<your-request-id>".

  You are now all set up to view and query your application logs in Grafana.

docker-compose up -d --build
