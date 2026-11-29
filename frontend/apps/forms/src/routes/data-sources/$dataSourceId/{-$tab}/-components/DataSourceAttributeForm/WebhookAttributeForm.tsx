import Box from "@mui/material/Box";
import { DataSourceSectionLayout } from "../layout/DataSourceSectionLayout";
import type { DataSourceAttributeFormComponent } from "./DataSourceAttributeForm";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import TextField from "@mui/material/TextField";
import { dataSourceHttpMethods } from "@/routes/data-sources/-constants/dataSourceHTTPMethods";
import { checkDataSourceType } from "@/utils/error";
import type { WebhookDataSourceAttributes } from "@/types/dataSourceAttributes";

export const WebhookAttributeForm: DataSourceAttributeFormComponent =
  function ({ dataSource }) {
    checkDataSourceType(dataSource.type, "webhook");
    const attr = dataSource.attributes as WebhookDataSourceAttributes;

    return (
      <DataSourceSectionLayout title="Set-up your API endpoint and parameters.">
        <Box component="form">
          <FormControl fullWidth>
            <InputLabel id="http-method">HTTP Method</InputLabel>
            <Select value={attr.method} labelId="http-method">
              {dataSourceHttpMethods.map((method) => (
                <MenuItem value={method} key={method} />
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <TextField label="Endpoint URL" value={attr.url} />
          </FormControl>
        </Box>
      </DataSourceSectionLayout>
    );
  };
