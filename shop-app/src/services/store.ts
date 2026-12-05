import { NativeAttributeValue, unmarshall } from "@aws-sdk/util-dynamodb";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { Constants } from "../utils/constants";
import AWSService from "../types/AWSService";
import RawAWSService from "../types/RawAWSService";
import { EventRequest } from "../types/Events";

/**
 * Remove attribute types from DynamoDB responses
 */
export const unmarshallAWSServices = (
  rawServices: RawAWSService[]
): AWSService[] =>
  rawServices.map(
    // Unmarshall only works on individual items, not an array of items
    (service) =>
      unmarshall(service as Record<string, NativeAttributeValue>) as AWSService
  );

export const storeApi = createApi({
  reducerPath: "storeApi",
  baseQuery: fetchBaseQuery({ baseUrl: Constants.BASE_URL }),
  endpoints: (builder) => ({
    // void = no parameters in query
    getAWSServices: builder.query<AWSService[], Record<string, string> | void>({
      // params = first argument passed to use...Query()
      // Return object based on AxiosRequestConfig: https://axios-http.com/docs/req_config
      query: (params) => ({
        url: "/",
        params: params ?? undefined,
      }),
      transformResponse: unmarshallAWSServices,
    }),
    // Amazon Pinpoint has been discontinued as of 10/30/26
    publishEvent: builder.mutation<string, EventRequest>({
      queryFn: () => ({ data: "" }),
      // query: (eventBody) => ({
      //   url: "/event",
      //   method: "POST",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: eventBody,
      // }),
    }),
  }),
});

export const { useGetAWSServicesQuery, usePublishEventMutation } = storeApi;
